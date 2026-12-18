<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web\Admin;

use App\Actions\Brand\ListBrandsAction;
use App\Actions\Phone\CreatePhoneAction;
use App\Actions\Phone\DeletePhoneAction;
use App\Actions\Phone\ListPhonesAction;
use App\Actions\Phone\UpdatePhoneAction;
use App\Actions\Shop\ListShopsAction;
use App\Enums\PhoneCondition;
use App\Enums\PhoneStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Phone\PhoneFilterRequest;
use App\Http\Requests\Phone\StorePhoneRequest;
use App\Http\Requests\Phone\UpdatePhoneRequest;
use App\Models\Phone;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Log;
use Illuminate\View\View;
use Throwable;

final class PhoneController extends Controller
{
    public function index(PhoneFilterRequest $request, ListPhonesAction $listPhones): View
    {
        $this->authorize('viewAny', Phone::class);

        $filter = $request->toDto();
        $phones = $listPhones->execute($filter, publishedOnly: false);
        $brands = $listPhones->distinctBrands();

        return view('admin.phones.index', [
            'phones' => $phones,
            'brands' => $brands,
            'statuses' => PhoneStatus::cases(),
            'filter' => $filter,
        ]);
    }

    public function create(ListShopsAction $listShops, ListBrandsAction $listBrands): View
    {
        $this->authorize('create', Phone::class);

        return view('admin.phones.create', [
            'statuses' => PhoneStatus::cases(),
            'conditions' => PhoneCondition::cases(),
            'shops' => $listShops->activeForDropdown(),
            'brands' => $listBrands->activeForDropdown(),
        ]);
    }

    public function store(StorePhoneRequest $request, CreatePhoneAction $createPhone): RedirectResponse
    {
        try {
            /** @var User $user */
            $user = $request->user();
            $phone = $createPhone->execute($request->toDto(), $user);

            return redirect()
                ->route('admin.phones.show', $phone)
                ->with('status', "Phone \"{$phone->name}\" uploaded with {$phone->images->count()} images and {$phone->shops->count()} shop reference(s).");
        } catch (Throwable $e) {
            Log::error('Phone creation failed: '.$e->getMessage(), ['exception' => $e]);

            return back()
                ->withInput()
                ->with('error', 'Something went wrong while uploading the phone. Please try again.');
        }
    }

    public function show(Phone $phone): View
    {
        $this->authorize('view', $phone);

        $phone->load(['images', 'shops', 'creator:id,name']);

        return view('admin.phones.show', [
            'phone' => $phone,
        ]);
    }

    public function edit(Phone $phone, ListShopsAction $listShops, ListBrandsAction $listBrands): View
    {
        $this->authorize('update', $phone);

        $phone->load(['images', 'shops']);

        return view('admin.phones.edit', [
            'phone' => $phone,
            'statuses' => PhoneStatus::cases(),
            'conditions' => PhoneCondition::cases(),
            'shops' => $listShops->activeForDropdown(),
            'brands' => $listBrands->activeForDropdown(),
        ]);
    }

    public function update(
        UpdatePhoneRequest $request,
        Phone $phone,
        UpdatePhoneAction $updatePhone,
    ): RedirectResponse {
        try {
            $updated = $updatePhone->execute($phone, $request->toDto());

            return redirect()
                ->route('admin.phones.show', $updated)
                ->with('status', "Phone \"{$updated->name}\" updated successfully.");
        } catch (Throwable $e) {
            Log::error('Phone update failed: '.$e->getMessage(), [
                'phone_id' => $phone->id,
                'exception' => $e,
            ]);

            return back()
                ->withInput()
                ->with('error', 'Something went wrong while updating the phone. Please try again.');
        }
    }

    public function destroy(Phone $phone, DeletePhoneAction $deletePhone): RedirectResponse
    {
        $this->authorize('delete', $phone);

        try {
            $name = $phone->name;
            $deletePhone->execute($phone);

            return redirect()
                ->route('admin.phones.index')
                ->with('status', "Phone \"{$name}\" deleted.");
        } catch (Throwable $e) {
            Log::error('Phone deletion failed: '.$e->getMessage(), [
                'phone_id' => $phone->id,
                'exception' => $e,
            ]);

            return back()->with('error', 'Something went wrong while deleting the phone. Please try again.');
        }
    }
}
