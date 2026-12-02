package dev.codearena.services;

import dev.codearena.dto.Catalog.*;
import dev.codearena.repositories.ProblemRepository;
import java.util.List;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly=true,isolation=Isolation.REPEATABLE_READ)
public class ProblemService {
    private final ProblemRepository repo;
    public ProblemService(ProblemRepository repo) { this.repo=repo; }

    public Page list(String q,String difficulty,String topic,int page,int size,String sort,String direction) {
        if (q.length()>120 || page<1 || size<1 || size>50 ||
                !Set.of("","EASY","MEDIUM","HARD").contains(difficulty) ||
                (!topic.isEmpty() && !validSlug(topic)) ||
                !Set.of("number","title","difficulty").contains(sort) ||
                !Set.of("asc","desc").contains(direction)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Invalid catalog filter, sort or pagination value.");
        }
        return repo.list(q.trim(),difficulty,topic,page,size,sort,direction.equals("desc"));
    }
    private boolean validSlug(String slug) {
        return slug.length()<=120 && slug.matches("[a-z0-9]+(-[a-z0-9]+)*");
    }
    public Detail detail(String slug) {
        var missing = new ResponseStatusException(HttpStatus.NOT_FOUND,"Problem was not found.");
        if (!validSlug(slug)) throw missing;
        return repo.detail(slug).orElseThrow(()->missing);
    }
    public Stats stats() { return repo.stats(); }
    public List<Topic> topics() { return repo.topics(); }
}
