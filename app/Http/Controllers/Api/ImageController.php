<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\File;

class ImageController extends Controller
{
    /**
     * Upload an image and return the URL
     *
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function upload(Request $request)
    {
        $request->validate([
            'image' => 'required|image|max:2048', // Max 2MB
        ]);

        if ($request->hasFile('image')) {
            // Store the file in the public disk
            $path = $request->file('image')->store('images/laboratories', 'public');
            
            // Get the full path to set permissions
            $fullPath = Storage::disk('public')->path($path);
            
            // Set readable permissions for web
            if (File::exists($fullPath)) {
                chmod($fullPath, 0644); // Set proper read permissions
            }
            
            // Get the URL
            $url = Storage::url('public/' . $path);
            
            return response()->json([
                'url' => $url,
                'success' => true
            ]);
        }

        return response()->json([
            'message' => 'No image file provided',
            'success' => false
        ], 400);
    }
}
