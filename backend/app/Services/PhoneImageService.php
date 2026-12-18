<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Phone;
use App\Models\PhoneImage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

final class PhoneImageService
{
    private const DISK = 'public';

    /**
     * Store newly uploaded images for a phone.
     *
     * @param  array<int, UploadedFile>  $files
     */
    public function storeImages(
        Phone $phone,
        array $files,
        int $startOrder = 0,
        ?int $primaryNewIndex = null,
    ): void {
        if ($files === []) {
            return;
        }

        $hasExistingPrimary = $phone->images()->where('is_primary', true)->exists();

        foreach ($files as $index => $file) {
            $extension = strtolower($file->getClientOriginalExtension());
            $mime = $file->getMimeType();

            if (
                in_array($extension, ['sql', 'php', 'phtml', 'phar', 'sh', 'html', 'htm', 'xss', 'exe', 'js'], true)
                || in_array($mime, ['application/x-php', 'text/html', 'application/x-sh', 'application/sql'], true)
            ) {
                abort(403, 'File type not allowed.');
            }

            $path = $file->store("phones/{$phone->id}", self::DISK);
            if ($path === false) {
                continue;
            }

            $isPrimary = false;
            if ($primaryNewIndex !== null && $index === $primaryNewIndex && ! $hasExistingPrimary) {
                $isPrimary = true;
            } elseif ($primaryNewIndex === null && ! $hasExistingPrimary && $index === 0) {
                $isPrimary = true;
            }

            $phone->images()->create([
                'path' => $path,
                'disk' => self::DISK,
                'alt_text' => $phone->name,
                'sort_order' => $startOrder + $index,
                'is_primary' => $isPrimary,
            ]);
        }
    }

    /**
     * Remove selected images from storage and database.
     *
     * @param  array<int, int>  $imageIds
     */
    public function removeImages(Phone $phone, array $imageIds): void
    {
        if ($imageIds === []) {
            return;
        }

        $images = $phone->images()->whereIn('id', $imageIds)->get(['id', 'path', 'disk']);
        foreach ($images as $image) {
            Storage::disk($image->disk)->delete($image->path);
            $image->delete();
        }
    }

    public function setPrimaryImage(Phone $phone, int $imageId): void
    {
        $exists = $phone->images()->where('id', $imageId)->exists();
        if (! $exists) {
            return;
        }

        $phone->images()->update(['is_primary' => false]);
        $phone->images()->where('id', $imageId)->update(['is_primary' => true]);
    }

    public function ensurePrimaryImageExists(Phone $phone): void
    {
        if ($phone->images()->where('is_primary', true)->exists()) {
            return;
        }

        /** @var PhoneImage|null $first */
        $first = $phone->images()->orderBy('sort_order')->orderBy('id')->first();
        if ($first !== null) {
            $first->update(['is_primary' => true]);
        }
    }

    public function deleteAllForPhone(Phone $phone): void
    {
        $images = $phone->images()->get(['id', 'path', 'disk']);
        foreach ($images as $image) {
            Storage::disk($image->disk)->delete($image->path);
        }
        Storage::disk(self::DISK)->deleteDirectory("phones/{$phone->id}");
    }
}
