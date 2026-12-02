// Test-only adapter over the committed seed. Never imported by the production application.
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import type {Page} from '@playwright/test'
const db=new DatabaseSync(':memory:')
db.exec(`ATTACH ':memory:' AS codearena;
CREATE TABLE codearena.problems(id INTEGER PRIMARY KEY,number,slug,title,difficulty,description,input_format,output_format,constraints_text,time_ms,memory_mb,published);
CREATE TABLE codearena.topics(slug,name);
CREATE TABLE codearena.problem_topics(problem_id,topic_slug);
CREATE TABLE codearena.test_cases(problem_id,position,visibility,input,expected_output);
CREATE TABLE codearena.examples(problem_id,position,explanation);
CREATE TABLE codearena.starter_code(problem_id,language,source);`)
db.exec(readFileSync(new URL('../../backend/src/main/resources/db/migration/V3__seed_problem_catalog.sql',import.meta.url),'utf8'))
const rows=db.prepare('SELECT * FROM codearena.problems ORDER BY number').all()
const topics=db.prepare('SELECT t.*,count(*) AS count FROM codearena.topics t JOIN codearena.problem_topics pt ON t.slug=pt.topic_slug GROUP BY t.slug ORDER BY name').all()
const items=rows.map(row=>({number:row.number,title:row.title,slug:row.slug,difficulty:row.difficulty,
  topics:db.prepare('SELECT t.name FROM codearena.topics t JOIN codearena.problem_topics pt ON t.slug=pt.topic_slug WHERE pt.problem_id=? ORDER BY name').all(row.id).map(t=>t.name)}))
export async function catalogFixture(page:Page) {
  await page.route('**/api/v1/topics',r=>r.fulfill({json:topics}))
  await page.route('**/api/v1/problems**',async r=>{
    const url=new URL(r.request().url()), p=url.searchParams
    const slug=url.pathname.split('/').pop()
    if(slug==='stats') return r.fulfill({json:{total:30,easy:12,medium:12,hard:6}})
    if(slug==='problems'){
      const matches=items.filter(i=>String(i.title).toLowerCase().includes((p.get('q')||'').toLowerCase()) && (!p.get('difficulty')||i.difficulty===p.get('difficulty')) && (!p.get('topic')||i.topics.includes(topics.find(t=>t.slug===p.get('topic'))?.name??'')))
      const rank = ['EASY','MEDIUM','HARD']
      const key = p.get('sort') || 'number'
      const sign = p.get('direction') === 'desc' ? -1 : 1
      matches.sort((a,b)=>{
        const difference = key==='title' ? String(a.title).localeCompare(String(b.title)) :
          key==='difficulty' ? rank.indexOf(String(a.difficulty))-rank.indexOf(String(b.difficulty)) :
          Number(a.number)-Number(b.number)
        return sign*difference || Number(a.number)-Number(b.number)
      })
      const pageNum=Number(p.get('page')||1),size=10
      return r.fulfill({json:{items:matches.slice((pageNum-1)*size,pageNum*size),total:matches.length,page:pageNum,size}})
    }
    const i=rows.findIndex(row=>row.slug===slug),row=rows[i]
    if(!row) return r.fulfill({status:404,json:{status:404}})
    return r.fulfill({json:{problem:items[i],description:row.description,inputFormat:row.input_format,outputFormat:row.output_format,constraints:row.constraints_text,timeMs:row.time_ms,memoryMb:row.memory_mb,
      previous:items[i-1]?.slug??null,next:items[i+1]?.slug??null,
      examples:db.prepare("SELECT input,expected_output AS output,explanation FROM codearena.test_cases JOIN codearena.examples USING(problem_id,position) WHERE visibility='PUBLIC' AND problem_id=? ORDER BY position").all(row.id),
      starters:db.prepare('SELECT language,source FROM codearena.starter_code WHERE problem_id=? ORDER BY language').all(row.id)}})
  })
}
