using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using DealHub.Application.Dtos.Responses.Files;

namespace DealHub.Application.Interfaces.Services
{
    public interface IFileStorageService
    {
        /// <summary>
        /// Uploads a file to storage
        /// </summary>
        Task<string> UploadFileAsync(Stream fileStream, string fileName, string contentType, string folder = "");

        /// <summary>
        /// Deletes a file from storage
        /// </summary>
        Task<bool> DeleteFileAsync(string fileUrl);

        /// <summary>
        /// Gets a pre-signed URL for temporary access
        /// </summary>
        Task<string> GetDownloadUrlAsync(string fileUrl, int expiryMinutes = 60);

        /// <summary>
        /// Validates file type and size
        /// </summary>
        Task<(bool IsValid, string ErrorMessage)> ValidateFileAsync(string contentType, long fileSize);

        /// <summary>
        /// Gets file metadata
        /// </summary>
        Task<FileMetadataDto> GetFileMetadataAsync(string fileUrl);

        /// <summary>
        /// Uploads multiple files
        /// </summary>
        Task<ICollection<string>> UploadFilesAsync(IList<IFormFile> files, string folder = "");

        /// <summary>
        /// Creates a folder/directory in storage
        /// </summary>
        Task<bool> CreateFolderAsync(string folderName);

        /// <summary>
        /// Lists files in a folder
        /// </summary>
        Task<ICollection<string>> ListFilesInFolderAsync(string folder);

        /// <summary>
        /// Copies a file within storage
        /// </summary>
        Task<string> CopyFileAsync(string sourceUrl, string destinationPath);

        /// <summary>
        /// Generates a unique file name to avoid conflicts
        /// </summary>
        string GenerateUniqueFileName(string originalFileName);

        /// <summary>
        /// Optimizes image files for web delivery
        /// </summary>
        Task<string> OptimizeImageAsync(Stream imageStream, string fileName, int maxWidth = 1200, int maxHeight = 1200);

        /// <summary>
        /// Gets storage usage statistics
        /// </summary>
        Task<StorageUsageDto> GetStorageUsageAsync();

        /// <summary>
        /// Cleans up temporary files older than specified days
        /// </summary>
        Task<int> CleanupTemporaryFilesAsync(int daysOld = 7);
    }
}
