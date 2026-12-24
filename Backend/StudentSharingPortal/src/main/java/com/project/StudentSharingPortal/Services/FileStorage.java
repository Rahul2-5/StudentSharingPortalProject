package com.project.StudentSharingPortal.Services;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.InputStreamResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;

/** Keeps uploaded files in a Supabase bucket, or in the uploads folder when SUPABASE_URL isn't set. */
@Service
public class FileStorage {

    @Value("${file.upload-dir:./uploads}")
    private String uploadDir;

    @Value("${SUPABASE_URL:}")
    private String supabaseUrl;

    @Value("${SUPABASE_KEY:}")
    private String supabaseKey;

    @Value("${SUPABASE_BUCKET:materials}")
    private String bucket;

    private final HttpClient http = HttpClient.newHttpClient();

    /** Returns what to remember as the material's file path. */
    public String save(MultipartFile file, String name) throws IOException {
        if (onDisk()) {
            Path folder = Files.createDirectories(Paths.get(uploadDir));
            Path target = folder.resolve(name);
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
            }
            return target.toString();
        }
        String type = file.getContentType() == null ? "application/octet-stream" : file.getContentType();
        HttpRequest.BodyPublisher body = HttpRequest.BodyPublishers.fromPublisher(
                HttpRequest.BodyPublishers.ofInputStream(() -> {
                    try {
                        return file.getInputStream();
                    } catch (IOException e) {
                        return null;
                    }
                }), file.getSize());
        send(request(name).header("Content-Type", type).POST(body)).body().readAllBytes();
        return name;
    }

    public Resource open(String path) throws IOException {
        if (onDisk()) {
            Resource onDisk = new FileSystemResource(path);
            if (!onDisk.isReadable()) {
                throw new IOException("Could not read file: " + path);
            }
            return onDisk;
        }
        HttpResponse<InputStream> response = send(request(path).GET());
        long size = response.headers().firstValueAsLong("Content-Length").orElse(-1);
        return new InputStreamResource(response.body()) {
            @Override
            public String getFilename() {
                return path;
            }

            @Override
            public long contentLength() {
                return size;
            }
        };
    }

    public void delete(String path) throws IOException {
        if (onDisk()) {
            Files.deleteIfExists(Paths.get(path));
        } else {
            send(request(path).DELETE()).body().readAllBytes();
        }
    }

    private boolean onDisk() {
        return supabaseUrl == null || supabaseUrl.isBlank();
    }

    private HttpRequest.Builder request(String name) {
        return HttpRequest.newBuilder(URI.create(supabaseUrl + "/storage/v1/object/" + bucket + "/" + name))
                .header("apikey", supabaseKey)
                .header("Authorization", "Bearer " + supabaseKey);
    }

    private HttpResponse<InputStream> send(HttpRequest.Builder request) throws IOException {
        HttpResponse<InputStream> response;
        try {
            response = http.send(request.build(), HttpResponse.BodyHandlers.ofInputStream());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IOException("Interrupted while talking to Supabase", e);
        }
        if (response.statusCode() != 200) {
            throw new IOException("Supabase answered " + response.statusCode() + ": " + new String(response.body().readAllBytes()));
        }
        return response;
    }
}
