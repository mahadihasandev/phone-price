@extends('layouts.admin')

@section('title', 'Upload Phone')
@section('page-title', 'Upload New Phone')
@section('page-subtitle', 'Add pricing, specifications, at least 2 images, and one or more shop references')

@section('content')
    <form method="POST" action="{{ route('admin.phones.store') }}" enctype="multipart/form-data">
        @csrf
        @include('admin.phones._form', ['submitLabel' => 'Publish Phone Product'])
    </form>
@endsection
