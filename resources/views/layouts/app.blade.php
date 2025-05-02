<footer class="bg-gray-100 border-t mt-auto py-6">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col md:flex-row justify-between items-center">
            <div class="mb-4 md:mb-0">
                <p class="text-sm text-gray-600">© {{ date('Y') }} Medical Test Booking. All rights reserved.</p>
            </div>
            <div class="flex space-x-6">
                <a href="{{ route('privacy.policy') }}" class="text-sm text-gray-600 hover:text-gray-900">Privacy Policy</a>
                <a href="{{ route('terms.service') }}" class="text-sm text-gray-600 hover:text-gray-900">Terms of Service</a>
            </div>
        </div>
    </div>
</footer> 