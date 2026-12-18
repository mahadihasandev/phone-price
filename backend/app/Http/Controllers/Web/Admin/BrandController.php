<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web\Admin;

use App\Actions\Brand\CreateBrandAction;
use App\Actions\Brand\DeleteBrandAction;
use App\Actions\Brand\ListBrandsAction;
use App\Actions\Brand\UpdateBrandAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Brand\StoreBrandRequest;
use App\Http\Requests\Brand\UpdateBrandRequest;
use App\Models\Brand;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Log;
use Illuminate\View\View;
use Throwable;

final class BrandController extends Controller
{
    public function index(ListBrandsAction $listBrands): View
    {
        $this->authorize('viewAny', Brand::class);

        return view('admin.brands.index', [
            'brands' => $listBrands->paginate(15),
        ]);
    }

    public function store(StoreBrandRequest $request, CreateBrandAction $createBrand): RedirectResponse
    {
        try {
            $brand = $createBrand->execute($request->toDto(defaultActive: true));

            return redirect()
                ->route('admin.brands.index')
                ->with('status', "Brand \"{$brand->name}\" created successfully.");
        } catch (Throwable $e) {
            Log::error('Brand creation failed: '.$e->getMessage(), ['exception' => $e]);

            return back()
                ->withInput()
                ->with('error', 'Something went wrong while creating the brand. Please try again.');
        }
    }

    public function update(
        UpdateBrandRequest $request,
        Brand $brand,
        UpdateBrandAction $updateBrand,
    ): RedirectResponse {
        try {
            $updated = $updateBrand->execute($brand, $request->toDto(defaultActive: false));

            return redirect()
                ->route('admin.brands.index')
                ->with('status', "Brand \"{$updated->name}\" updated.");
        } catch (Throwable $e) {
            Log::error('Brand update failed: '.$e->getMessage(), [
                'brand_id' => $brand->id,
                'exception' => $e,
            ]);

            return back()->with('error', 'Something went wrong while updating the brand. Please try again.');
        }
    }

    public function destroy(Brand $brand, DeleteBrandAction $deleteBrand): RedirectResponse
    {
        $this->authorize('delete', $brand);

        try {
            $name = $brand->name;
            $deleteBrand->execute($brand);

            return redirect()
                ->route('admin.brands.index')
                ->with('status', "Brand \"{$name}\" deleted.");
        } catch (Throwable $e) {
            Log::error('Brand deletion failed: '.$e->getMessage(), [
                'brand_id' => $brand->id,
                'exception' => $e,
            ]);

            return back()->with('error', 'Something went wrong while deleting the brand. Please try again.');
        }
    }
}
