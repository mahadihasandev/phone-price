<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use finfo;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

final class ValidateUploadedFiles
{
    private const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024;

    /**
     * @var array<int, string>
     */
    private array $allowedExtensions = [
        'jpg',
        'jpeg',
        'png',
        'gif',
        'webp',
        'pdf',
        'csv',
        'xlsx',
    ];

    /**
     * @var array<int, string>
     */
    private array $allowedMimes = [
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp',
        'application/pdf',
        'text/csv',
        'text/plain',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        foreach ($this->getAllFiles($request->allFiles()) as $file) {
            if (! $this->isFileSafe($file)) {
                $message = 'File upload blocked for security reasons.';

                if ($request->is('api/*') || $request->expectsJson()) {
                    return response()->json([
                        'success' => false,
                        'message' => $message,
                    ], Response::HTTP_UNPROCESSABLE_ENTITY);
                }

                return back()
                    ->withInput()
                    ->with('file_error_message', $message);
            }
        }

        return $next($request);
    }

    /**
     * Flatten nested uploaded files (supports arrays of files).
     *
     * @param  array<string, mixed>  $files
     * @return array<int, UploadedFile>
     */
    private function getAllFiles(array $files): array
    {
        $all = [];

        array_walk_recursive($files, static function (mixed $file) use (&$all): void {
            if ($file instanceof UploadedFile) {
                $all[] = $file;
            }
        });

        return $all;
    }

    private function isFileSafe(UploadedFile $file): bool
    {
        if (! $file->isValid()) {
            return false;
        }

        $originalName = $file->getClientOriginalName();
        $extension = strtolower($file->getClientOriginalExtension());
        $realPath = $file->getRealPath();

        if ($realPath === false) {
            return false;
        }

        // Reject dangerous extensions and double extensions (e.g. shell.php.jpg or file.php)
        if (preg_match('/\.(php|phtml|phar|exe|sh|js|html|htm|jar|py|pl|sql|xss)$/i', $originalName) === 1) {
            return false;
        }

        if (preg_match('/\.[^.]+\.(php|phtml|phar|exe|sh|js|html|htm|jar|py|pl|sql|xss)\./i', $originalName) === 1) {
            return false;
        }

        if (! in_array($extension, $this->allowedExtensions, true)) {
            return false;
        }

        try {
            $finfo = new finfo(FILEINFO_MIME_TYPE);
            $mime = $finfo->file($realPath);
        } catch (Throwable) {
            return false;
        }

        if (! is_string($mime) || ! in_array($mime, $this->allowedMimes, true)) {
            return false;
        }

        $size = $file->getSize();
        if ($size === false || $size > self::MAX_FILE_SIZE_BYTES) {
            return false;
        }

        return true;
    }
}
