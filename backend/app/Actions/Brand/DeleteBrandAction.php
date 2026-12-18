<?php

declare(strict_types=1);

namespace App\Actions\Brand;

use App\Models\Brand;
use Illuminate\Support\Facades\Storage;

final class DeleteBrandAction
{
    public function execute(Brand $brand): void
    {
        if ($brand->logo_path !== null) {
            Storage::disk($brand->disk)->delete($brand->logo_path);
        }

        $brand->delete();
    }
}
