<?php

namespace App\Http\Controllers\admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use inertia\inertia;
class UserController extends Controller
{
    public function index(){

        return inertia::render('Admin/Manage-Users/ManageUsers');
    }
}
