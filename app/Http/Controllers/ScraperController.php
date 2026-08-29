<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\ScraperService;

class ScraperController extends Controller
{
    protected $scraperService;

    public function __construct(ScraperService $scraperService)
    {
        $this->scraperService = $scraperService;
    }

    public function scrape(Request $request)
    {
        $params = $request->all();
        $results = $this->scraperService->scrape($params);

        return response()->json([
            'success' => true,
            'count' => count($results),
            'leads' => $results
        ]);
    }
}
