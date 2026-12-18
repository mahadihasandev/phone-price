@extends('layouts.admin')

@section('title', 'Edit Phone')
@section('page-title', 'Edit: ' . $phone->name)
@section('page-subtitle', 'Update pricing, specifications, gallery images, and shop references')

@section('header-actions')
    <a href="{{ route('admin.phones.show', $phone) }}" class="btn btn-outline">View Details</a>
@endsection

@section('content')
    <form method="POST" action="{{ route('admin.phones.update', $phone) }}" enctype="multipart/form-data">
        @csrf
        @method('PUT')
        @include('admin.phones._form', ['submitLabel' => 'Save Changes'])
    </form>
@endsection
