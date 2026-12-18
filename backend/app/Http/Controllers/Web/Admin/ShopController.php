<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web\Admin;

use App\Actions\Shop\CreateShopAction;
use App\Actions\Shop\DeleteShopAction;
use App\Actions\Shop\ListShopsAction;
use App\Actions\Shop\UpdateShopAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Shop\StoreShopRequest;
use App\Http\Requests\Shop\UpdateShopRequest;
use App\Models\Shop;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Log;
use Illuminate\View\View;
use Throwable;

final class ShopController extends Controller
{
    public function index(ListShopsAction $listShops): View
    {
        $this->authorize('viewAny', Shop::class);

        return view('admin.shops.index', [
            'shops' => $listShops->paginate(15),
        ]);
    }

    public function store(StoreShopRequest $request, CreateShopAction $createShop): RedirectResponse
    {
        try {
            $shop = $createShop->execute($request->toDto());

            return redirect()
                ->route('admin.shops.index')
                ->with('status', "Shop \"{$shop->name}\" created successfully.");
        } catch (Throwable $e) {
            Log::error('Shop creation failed: '.$e->getMessage(), ['exception' => $e]);

            return back()
                ->withInput()
                ->with('error', 'Something went wrong while creating the shop. Please try again.');
        }
    }

    public function update(
        UpdateShopRequest $request,
        Shop $shop,
        UpdateShopAction $updateShop,
    ): RedirectResponse {
        try {
            $updated = $updateShop->execute($shop, $request->toDto());

            return redirect()
                ->route('admin.shops.index')
                ->with('status', "Shop \"{$updated->name}\" updated.");
        } catch (Throwable $e) {
            Log::error('Shop update failed: '.$e->getMessage(), [
                'shop_id' => $shop->id,
                'exception' => $e,
            ]);

            return back()->with('error', 'Something went wrong while updating the shop. Please try again.');
        }
    }

    public function destroy(Shop $shop, DeleteShopAction $deleteShop): RedirectResponse
    {
        $this->authorize('delete', $shop);

        try {
            $name = $shop->name;
            $deleteShop->execute($shop);

            return redirect()
                ->route('admin.shops.index')
                ->with('status', "Shop \"{$name}\" deleted.");
        } catch (Throwable $e) {
            Log::error('Shop deletion failed: '.$e->getMessage(), [
                'shop_id' => $shop->id,
                'exception' => $e,
            ]);

            return back()->with('error', 'Something went wrong while deleting the shop. Please try again.');
        }
    }
}
