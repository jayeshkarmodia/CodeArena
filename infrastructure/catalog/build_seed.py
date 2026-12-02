"""Build the immutable V3 seed, or compare it with a fresh reference calculation."""
from collections import Counter
from functools import cache
from itertools import combinations, groupby
from pathlib import Path
import sys

# Each specification includes two independently worked examples for [3,1,4,1] and [2,2,2].
# Strings encode values 1..26 as lowercase letters. Node definitions use one-based labels.
PROBLEMS = [
("Relay Peaks","Arrays","A relay records signal levels in arrival order. Count interior readings strictly higher than both immediate neighbors.",1,"Only the reading 4 exceeds both neighbors.",0,"Equal neighbors cannot form a peak."),
("First Quiet Channel","Hashing Arrays","Return the first channel ID that appears exactly once, or 0 if every ID repeats.",3,"Channel 3 occurs once and arrives first.",0,"All three events use channel 2."),
("Docking Drift","Arrays","A cart starts at zero. On odd-numbered steps add the reading and on even steps subtract it. Report its final position.",5,"The position is 3 - 1 + 4 - 1 = 5.",2,"Alternating three twos leaves 2."),
("Ink Run","Strings","A label printer receives a lowercase word. Find the length of its longest contiguous run of one letter.",1,"Cada has no matching neighbors.",3,"All three letters of bbb form one run."),
("Mirror Repairs","Strings Two-Pointers","Replace individual letters in a ribbon word to make it a palindrome. Find the minimum number of replacements.",2,"The first and last letters differ, as do the inner pair.",0,"The ribbon is already symmetric."),
("Spare Spools","Hashing Greedy-Algorithms","Two spools with equal IDs make a kit. Each spool can enter one kit. Count the maximum number of kits.",1,"The two spools marked 1 form a kit.",1,"Two of the three identical spools make one kit."),
("Median Locker","Sorting","Sort the locker heights in nondecreasing order and report the lower middle height. For even n use position n/2 in one-based order.",1,"Sorted heights are 1 1 3 4; position 2 holds 1.",2,"The middle height is 2."),
("Gate Changes","Arrays","A scanner stays on its current channel between readings. Count adjacent pairs of readings with different channel IDs.",3,"All three transitions change channel.",0,"The scanner stays on channel 2."),
("Balanced Shelves","Arrays","Count cut positions between adjacent boxes for which the sums of weights on the left and right are equal.",0,"The total weight is odd.",0,"No prefix has weight 3."),
("Stamp Alphabet","Strings Hashing","Count the distinct lowercase stamp letters in a word.",3,"The word cada uses a, c and d.",1,"Only b occurs."),
("Last Arrival","Queues","Tickets enter a FIFO queue in the given order. Process all odd-valued tickets first in arrival order, then all even-valued tickets in arrival order. Report the last ticket value processed.",4,"The only even ticket is 4 and it is processed last.",2,"The final even ticket is 2."),
("Warmup Streak","Arrays","Find the longest contiguous block in which each reading after the first strictly exceeds its predecessor.",2,"The readings 1 and 4 form an increasing block.",1,"Each increase stops after one reading."),
("Distinct Broadcast","Sliding-Window Hashing","Find the maximum length of a contiguous broadcast containing no repeated station ID.",3,"The prefix 3 1 4 uses three different stations.",1,"Every pair of adjacent stations repeats."),
("Crate Rendezvous","Two-Pointers Sorting","Two distinct crates travel together only if their weights sum to an even number. Count unordered pairs of crate positions that qualify.",3,"The three odd crates form three pairs.",3,"Any two of the three even crates qualify."),
("Stronger Beacon","Stacks","For each beacon, locate the first strictly higher beacon to its right. Sum their index distances, using zero when none exists.",3,"The first two beacons reach 4 at distances 2 and 1.",0,"No beacon is strictly higher."),
("Two Couriers","Binary-Search Greedy-Algorithms","Split the sequence into at most two nonempty contiguous loads. Minimize the heavier load sum. With one load its own sum is the cost.",5,"Split after 3 1 to get loads 4 and 5.",4,"Splitting after either outside ticket gives a larger load of 4."),
("Archive Chain","Linked-Lists","Each index i from 1 to n is a linked record. Its successor is 1 + (value at i modulo n). Starting at record 1, count distinct records seen before revisiting a record.",3,"The walk visits 1, 4, 2 and then repeats 2.",2,"Record 1 points to 3, which points to itself."),
("Signal Echoes","Hashing Arrays","Count contiguous nonempty segments whose sum is divisible by 3.",3,"The qualifying segments are [3], [3,1,4,1] and [1,4,1].",1,"The whole sequence sums to 6."),
("Relay Tree Depth","Trees Recursion","Record 1 is the root. For i from 2 to n, its parent is 1 + (value at i modulo (i-1)). Report the maximum depth in edges.",2,"Record 4 attaches to record 2, two edges from the root.",1,"Both children attach directly to record 1."),
("Dispatch Islands","Graphs","Each station i (one-based) builds an undirected link to station 1 + (value at i modulo n). Count connected components, including isolated self-linked stations.",1,"All stations are joined through station 1 or 2.",1,"Every station connects to 3."),
("Token Press","Stacks Strings","Scan the word left to right. Push each letter onto a stack unless it matches the top letter, in which case pop the top instead. Report the final stack size.",4,"No adjacent letters cancel in cada.",1,"The first pair cancels; one b remains."),
("Quiet Shifts","Dynamic-Programming","Choose any shifts with no adjacent positions and maximize the sum of their payouts.",7,"Taking 3 and 4 earns 7.",4,"The first and last shifts pay 4 together."),
("Patch Stack","Binary-Search Sorting","Keep patches in arrival order, skipping any number, with strictly increasing sizes. Find the largest number of patches you can keep.",2,"A longest selection is 1 followed by 4.",1,"Equal sizes cannot be stacked."),
("Round Robin Desk","Queues","Each ticket needs the given number of unit service turns. Serve the front ticket for one turn, then append it to the back if unfinished. Count turns up to and including completion of the first ticket.",7,"The first ticket finishes on its third turn.",4,"Ticket 1 finishes on turn 4."),
("Kiln Ring","Dynamic-Programming","Crates form a circle. Merge any two adjacent crates into one of combined weight and pay that weight. Minimize total cost until one crate remains. A lone crate costs zero.",18,"Pair adjacent crates of weights 3 and 1, and 4 and 1, then combine the results.",10,"Merge two twos for 4, then pay 6."),
("Letter Routes","Dynamic-Programming Strings","Count distinct nonempty strings obtainable by deleting zero or more letters while preserving order. Output the count modulo 1000000007.",13,"Repeated a makes some deletion patterns spell the same word.",3,"The possible words are b, bb and bbb."),
("Floor Ledger","Stacks Arrays","For every contiguous nonempty interval, record its minimum reading. Sum these minima over all intervals.",15,"Single readings sum to 9; the six longer intervals each contribute 1.",12,"Six intervals each have minimum 2."),
("Kiln Release","Dynamic-Programming Recursion","Remove the tiles one by one. Removing a tile earns its value times the nearest remaining value on each side; use 1 beyond either end. Maximize total earnings.",32,"Remove the inner 1 for 12, the 3 for 12, the last 1 for 4 and the 4 for 4.",14,"Remove the middle tile for 8, then earn 4 and 2."),
("Crossing Freight","Sorting Arrays","For each pair i < j with weight i strictly greater than weight j, charge the weight difference times the index distance. Sum all charges.",11,"Descending pairs contribute their differences multiplied by distance.",0,"Equal weights never incur a charge."),
("Palindrome Charter","Dynamic-Programming Strings","Partition the word into nonempty contiguous palindromes. Count all partitions with the minimum possible number of pieces, modulo 1000000007.",1,"Only one minimum partition exists.",1,"Using the entire palindrome is optimal."),
]

def segments(a):
    return [a[i:j] for i in range(len(a)) for j in range(i+1,len(a)+1)]

def reference(k,a):
    n=len(a)
    freq=Counter(a)
    if k==1: return sum(x<y>z for x,y,z in zip(a,a[1:],a[2:]))
    if k==2: return next((x for x in a if freq[x]==1),0)
    if k==3: return sum(a[::2])-sum(a[1::2])
    if k==4: return max(len(list(g)) for _,g in groupby(a))
    if k==5: return sum(x!=y for x,y in zip(a,reversed(a)))//2
    if k==6: return sum(v//2 for v in freq.values())
    if k==7: return sorted(a)[(n-1)//2]
    if k==8: return sum(x!=y for x,y in zip(a,a[1:]))
    if k==9: return sum(2*sum(a[:i])==sum(a) for i in range(1,n))
    if k==10: return len(freq)
    if k==11: return next((x for x in reversed(a) if x%2==0),a[-1])
    if k==12: return max(len(s) for s in segments(a) if all(x<y for x,y in zip(s,s[1:])))
    if k==13: return max(len(s) for s in segments(a) if len(set(s))==len(s))
    if k==14: return sum((x+y)%2==0 for x,y in combinations(a,2))
    if k==15: return sum(next((j-i for j in range(i+1,n) if a[j]>x),0) for i,x in enumerate(a))
    if k==16: return min(max(sum(a[:i]),sum(a[i:])) for i in range(1,n+1))
    if k==17:
        seen=set()
        i=0
        while i not in seen:
            seen.add(i)
            i=a[i]%n
        return len(seen)
    if k==18: return sum(sum(s)%3==0 for s in segments(a))
    if k==19:
        depth=[0]
        for i in range(1,n): depth.append(1+depth[a[i]%i])
        return max(depth)
    if k==20:
        groups=[{i} for i in range(n)]
        for i,x in enumerate(a):
            left=next(g for g in groups if i in g)
            right=next(g for g in groups if x%n in g)
            if left!=right:
                left.update(right)
                groups.remove(right)
        return len(groups)
    if k==21:
        stack=[]
        for x in a:
            if stack and stack[-1]==x: stack.pop()
            else: stack.append(x)
        return len(stack)
    if k==22: return max(sum(a[i] for i in range(n) if mask>>i&1) for mask in range(1<<n) if not mask & (mask<<1))
    if k==23: return max(len(s) for j in range(1,n+1) for s in combinations(a,j) if all(x<y for x,y in zip(s,s[1:])))
    if k==24: return a[0]+sum(min(x,a[0]-1) for x in a[1:])
    if k==25:
        @cache
        def merge(s):
            if len(s)==1: return 0
            return min(sum(s)+merge(s[:i])+merge(s[i:]) for i in range(1,len(s)))
        return min(merge(tuple(a[i:]+a[:i])) for i in range(n))
    if k==26: return len({s for j in range(1,n+1) for s in combinations(a,j)})%1000000007
    if k==27: return sum(min(s) for s in segments(a))
    if k==28:
        @cache
        def release(s):
            if not s: return 0
            padded=(1,)+s+(1,)
            return max(padded[i]*padded[i+1]*padded[i+2]+release(s[:i]+s[i+1:]) for i in range(len(s)))
        return release(tuple(a))
    if k==29: return sum((x-a[j])*(j-i) for i,x in enumerate(a) for j in range(i+1,n) if x>a[j])
    if k==30:
        partitions=[(0,1)]
        for end in range(1,n+1):
            options=[partitions[start] for start in range(end) if a[start:end]==a[start:end][::-1]]
            best=min(cost for cost,_ in options)
            partitions.append((best+1,sum(count for cost,count in options if cost==best)%1000000007))
        return partitions[-1][1]

CASES=[[3,1,4,1],[2,2,2],[1],[26],[1,2,3,4,5],[5,4,3,2,1],[1,3,1,3,1,3],[4,1,1,4],[2,1,2,3,1,3]]
LANGUAGES={
'cpp': '#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    BODY\n    // Compute and print the answer.\n    return 0;\n}\n',
'java': 'import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));\n        int n = Integer.parseInt(in.readLine().trim());\n        BODY\n        // Compute and print the answer.\n    }\n}\n',
'python': 'import sys\n\ndef main():\n    n = int(sys.stdin.readline())\n    BODY\n    # Compute and print the answer.\n\nif __name__ == "__main__":\n    main()\n'}
def slug(title): return title.lower().replace(' ','-')
def quote(x): return "'"+str(x).replace("'","''")+"'"

def build():
    sql=['-- Generated by infrastructure/catalog/build_seed.py. Applied once by Flyway.']
    def insert(table,columns,values):
        sql.append(f"INSERT INTO codearena.{table} ({columns}) VALUES ({', '.join(values)});")
    topics=sorted({t for _,tags,*_ in PROBLEMS for t in tags.split()})
    for t in topics: insert('topics','slug,name',[quote(slug(t)),quote(t.replace('-',' '))])
    for number,(title,tags,description,out1,why1,out2,why2) in enumerate(PROBLEMS,1):
        word='Strings' in tags.split()
        limit={25:150,28:250,30:2000}.get(number,100000)
        # Keep the maximum possible weighted inversion sum within signed 64-bit range.
        input_fmt='Line 1 contains n. Line 2 contains '+('a word of n lowercase English letters.' if word else 'n space-separated positive integers.')
        constraints=f'1 <= n <= {limit}.'+('' if word else ' Each value is between 1 and 26 inclusive.')
        values=[str(number),quote(slug(title)),quote(title),quote('EASY' if number<=12 else 'MEDIUM' if number<=24 else 'HARD'),quote(description),quote(input_fmt),quote('Print one integer followed by a newline.'),quote(constraints),'2000','256','true']
        insert('problems','number,slug,title,difficulty,description,input_format,output_format,constraints_text,time_ms,memory_mb,published',values)
        pid=f'(SELECT id FROM codearena.problems WHERE number={number})'
        for t in tags.split(): insert('problem_topics','problem_id,topic_slug',[pid,quote(slug(t))])
        for pos,a in enumerate(CASES,1):
            output=reference(number,a)
            if pos<=2: assert output==(out1,out2)[pos-1],(title,pos,output)
            data=''.join(chr(96+x) for x in a) if word else ' '.join(map(str,a))
            insert('test_cases','problem_id,position,visibility,input,expected_output',[pid,str(pos),quote('PUBLIC' if pos<=2 else 'HIDDEN'),quote(f'{len(a)}\n{data}\n'),quote(f'{output}\n')])
            if pos<=2: insert('examples','problem_id,position,explanation',[pid,str(pos),quote((why1,why2)[pos-1])])
        bodies={'cpp':'string word; cin >> word;' if word else 'vector<int> values(n);\n    for (int &value : values) cin >> value;',
                'java':'String word = in.readLine().trim();' if word else 'StringTokenizer tokens = new StringTokenizer(in.readLine());\n        int[] values = new int[n];\n        for (int i = 0; i < n; i++) values[i] = Integer.parseInt(tokens.nextToken());',
                'python':'word = sys.stdin.readline().strip()' if word else 'values = list(map(int, sys.stdin.readline().split()))'}
        for lang,template in LANGUAGES.items(): insert('starter_code','problem_id,language,source',[pid,quote(lang),quote(template.replace('BODY',bodies[lang]))])
    return '\n'.join(sql)+'\n'

if __name__=='__main__':
    target=Path(__file__).resolve().parents[2]/'backend/src/main/resources/db/migration/V3__seed_problem_catalog.sql'
    result=build()
    if '--check' in sys.argv:
        assert target.read_text(encoding='utf8')==result,'Seed differs from reference'
    else: target.write_text(result,encoding='utf8',newline='\n')
    print('Verified 30 problems and 270 case outputs.')
