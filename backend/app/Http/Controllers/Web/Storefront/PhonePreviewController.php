<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web\Storefront;

use App\Actions\Analytics\RecordVisitAction;
use App\Actions\Phone\GetPhoneBySlugAction;
use App\Actions\Phone\ListPhonesAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Phone\PhoneFilterRequest;
use Illuminate\Http\Request;
use Illuminate\View\View;

final class PhonePreviewController extends Controller
{
    public function index(
        PhoneFilterRequest $request,
        ListPhonesAction $listPhones,
        RecordVisitAction $recordVisit,
    ): View {
        $recordVisit->fromRequest($request);
        $filter = $request->toDto();

        return view('storefront.index', [
            'phones' => $listPhones->execute($filter, publishedOnly: true),
            'brands' => $listPhones->distinctBrands(),
            'filter' => $filter,
        ]);
    }

    public function show(
        Request $request,
        string $slug,
        GetPhoneBySlugAction $getPhoneBySlug,
        RecordVisitAction $recordVisit,
    ): View {
        $phone = $getPhoneBySlug->execute($slug, publishedOnly: true);
        $recordVisit->fromRequest($request, $phone);
        $phone->refresh();

        return view('storefront.show', [
            'phone' => $phone,
        ]);
    }
}
