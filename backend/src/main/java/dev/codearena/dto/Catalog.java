package dev.codearena.dto;

import java.util.List;

public final class Catalog {
    private Catalog() {}
    public record Summary(int number, String slug, String title, String difficulty, List<String> topics) {}
    public record Page(List<Summary> items, long total, int page, int size) {}
    public record Stats(long total, long easy, long medium, long hard) {}
    public record Topic(String slug, String name, long count) {}
    public record Example(String input, String output, String explanation) {}
    public record Starter(String language, String source) {}
    public record Detail(Summary problem, String description, String inputFormat, String outputFormat,
                         String constraints, int timeMs, int memoryMb, List<Example> examples,
                         List<Starter> starters, String previous, String next) {}
}
