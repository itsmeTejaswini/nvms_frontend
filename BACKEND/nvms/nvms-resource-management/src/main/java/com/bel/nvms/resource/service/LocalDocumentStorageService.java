package com.bel.nvms.resource.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.bel.nvms.common.exception.BadRequestException;
import com.bel.nvms.resource.entity.DocumentType;

@Service
public class LocalDocumentStorageService {

	private static final long MAX_FILE_SIZE = 5L * 1024L * 1024L;
	private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "pdf");

	private final Path rootLocation;

	public LocalDocumentStorageService(@Value("${app.file-storage.location:./nvms-uploads}") String location) {
		this.rootLocation = Paths.get(location).toAbsolutePath().normalize();
	}

	public StoredDocument store(MultipartFile file, UUID candidatePublicId, DocumentType documentType) {
		if (file == null || file.isEmpty())
			return null;
		if (file.getSize() > MAX_FILE_SIZE) {
			throw new BadRequestException("Each uploaded file must be 5 MB or smaller: " + documentType);
		}

		String originalName = file.getOriginalFilename() == null ? "document"
				: Paths.get(file.getOriginalFilename()).getFileName().toString();
		int dot = originalName.lastIndexOf('.');
		if (dot < 0 || dot == originalName.length() - 1) {
			throw new BadRequestException("File must have JPG, JPEG, PNG or PDF extension: " + documentType);
		}
		String extension = originalName.substring(dot + 1).toLowerCase(Locale.ROOT);
		if (!ALLOWED_EXTENSIONS.contains(extension)) {
			throw new BadRequestException("Only JPG, JPEG, PNG and PDF files are allowed: " + documentType);
		}
		if (documentType == DocumentType.VENDOR_PHOTO && "pdf".equals(extension)) {
			throw new BadRequestException("Vendor photo must be JPG, JPEG or PNG.");
		}

		String contentType = file.getContentType();
		if (contentType != null && !contentType.isBlank()) {
			boolean validType = switch (extension) {
			case "jpg", "jpeg" ->
				contentType.equalsIgnoreCase("image/jpeg") || contentType.equalsIgnoreCase("image/pjpeg");
			case "png" -> contentType.equalsIgnoreCase("image/png");
			case "pdf" -> contentType.equalsIgnoreCase("application/pdf");
			default -> false;
			};
			if (!validType)
				throw new BadRequestException("File content type does not match its extension: " + documentType);
		}

		try {
			Path candidateFolder = rootLocation.resolve(candidatePublicId.toString()).normalize();
			if (!candidateFolder.startsWith(rootLocation))
				throw new BadRequestException("Invalid storage path.");
			Files.createDirectories(candidateFolder);
			String storedName = documentType.name().toLowerCase(Locale.ROOT) + "-" + UUID.randomUUID() + "."
					+ extension;
			Path destination = candidateFolder.resolve(storedName).normalize();
			if (!destination.startsWith(candidateFolder))
				throw new BadRequestException("Invalid file name.");
			Files.copy(file.getInputStream(), destination);
			return new StoredDocument(originalName, storedName, destination.toString(), contentType, file.getSize());
		} catch (IOException ex) {
			throw new IllegalStateException("Could not store uploaded document.", ex);
		}
	}

	public void deleteCandidateFolder(UUID candidatePublicId) {
		if (candidatePublicId == null)
			return;
		Path folder = rootLocation.resolve(candidatePublicId.toString()).normalize();
		if (!folder.startsWith(rootLocation) || !Files.exists(folder))
			return;
		try (var paths = Files.walk(folder)) {
			paths.sorted(java.util.Comparator.reverseOrder()).forEach(path -> {
				try {
					Files.deleteIfExists(path);
				} catch (IOException ignored) {
				}
			});
		} catch (IOException ignored) {
		}
	}

	public record StoredDocument(String originalFileName, String storedFileName, String filePath, String contentType,
			Long fileSize) {
	}
}
