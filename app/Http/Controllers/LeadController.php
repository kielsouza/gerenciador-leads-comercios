<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Lead;

class LeadController extends Controller
{
    public function index()
    {
        $leads = Lead::orderBy('created_at', 'desc')->get();
        return response()->json([
            'success' => true,
            'leads' => $leads
        ]);
    }

    public function store(Request $request)
    {
        $input = $request->all();

        // Handle array of leads or single lead
        if (isset($input['leads']) && is_array($input['leads'])) {
            $created = [];
            foreach ($input['leads'] as $item) {
                $lead = Lead::create([
                    'name' => $item['name'] ?? 'Empório',
                    'niche' => $item['niche'] ?? 'Geral',
                    'niche_id' => $item['nicheId'] ?? $item['niche_id'] ?? 'mercados',
                    'phone' => $item['phone'] ?? '',
                    'phone_raw' => $item['phoneRaw'] ?? $item['phone_raw'] ?? '',
                    'has_whatsapp' => $item['hasWhatsApp'] ?? $item['has_whatsapp'] ?? false,
                    'email' => $item['email'] ?? '',
                    'contact_person' => $item['contactPerson'] ?? $item['contact_person'] ?? '',
                    'address' => $item['address'] ?? '',
                    'neighborhood' => $item['neighborhood'] ?? '',
                    'city' => $item['city'] ?? '',
                    'state' => $item['state'] ?? 'SP',
                    'country' => $item['country'] ?? 'Brasil',
                    'distance_km' => $item['distanceKm'] ?? $item['distance_km'] ?? 0,
                    'cnpj' => $item['cnpj'] ?? '',
                    'rating' => $item['rating'] ?? 5.0,
                    'reviews_count' => $item['reviewsCount'] ?? $item['reviews_count'] ?? 10,
                    'deal_value' => $item['dealValue'] ?? $item['deal_value'] ?? 5000,
                    'stage' => $item['stage'] ?? 'Prospecção',
                    'source' => $item['source'] ?? 'PHP Scraper',
                    'notes' => $item['notes'] ?? [],
                ]);
                $created[] = $lead;
            }
            return response()->json(['success' => true, 'created_count' => count($created), 'leads' => $created]);
        }

        $lead = Lead::create($request->all());
        return response()->json(['success' => true, 'lead' => $lead]);
    }

    public function update(Request $request, $id)
    {
        $lead = Lead::find($id);
        if (!$lead) {
            return response()->json(['success' => false, 'message' => 'Lead não encontrado'], 404);
        }

        $lead->update($request->all());
        return response()->json(['success' => true, 'lead' => $lead]);
    }

    public function destroy($id)
    {
        $lead = Lead::find($id);
        if ($lead) {
            $lead->delete();
        }
        return response()->json(['success' => true, 'message' => 'Lead removido com sucesso']);
    }

    public function exportCsv()
    {
        $leads = Lead::all();
        $headers = [
            "Content-type" => "text/csv; charset=UTF-8",
            "Content-Disposition" => "attachment; filename=leads_carteira_laravel.csv",
            "Pragma" => "no-cache",
            "Cache-Control" => "must-revalidate, post-check=0, pre-check=0",
            "Expires" => "0"
        ];

        $columns = ['ID', 'Empresa', 'Nicho', 'Telefone', 'WhatsApp', 'Contato', 'Bairro', 'Cidade', 'Estágio', 'Valor R$'];

        $callback = function() use($leads, $columns) {
            $file = fopen('php://output', 'w');
            fputs($file, "\xEF\xBB\xBF");
            fputcsv($file, $columns, ';');

            foreach ($leads as $lead) {
                fputcsv($file, [
                    $lead->id,
                    $lead->name,
                    $lead->niche,
                    $lead->phone,
                    $lead->has_whatsapp ? 'Sim' : 'Não',
                    $lead->contact_person,
                    $lead->neighborhood,
                    $lead->city,
                    $lead->stage,
                    $lead->deal_value
                ], ';');
            }
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}
