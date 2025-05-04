import { Head, useForm } from "@inertiajs/react"
import { LoaderCircle, User, MapPin, Check, Phone } from "lucide-react"
import { type FormEventHandler, useState } from "react"
import PhoneInput from "react-phone-number-input"
import "react-phone-number-input/style.css"
import "@/../../resources/css/phone-input.css"

import InputError from "@/components/input-error"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import AuthLayout from "@/layouts/auth-layout"
import { cn } from "@/lib/utils"

type RegisterCompletionForm = {
  phone_number: string
  address: string
  gender: string
}

export default function RegisterCompletion() {
  const { data, setData, post, processing, errors } = useForm<RegisterCompletionForm>({
    phone_number: "",
    address: "",
    gender: "",
  })

  const [focusedField, setFocusedField] = useState<string | null>(null)

  const submit: FormEventHandler = (e) => {
    e.preventDefault()
    post(route("register.completion.store"))
  }

  return (
    <AuthLayout 
      title="Complete Your Profile" 
      description="Please provide a few more details to complete your registration"
    >
      <Head title="Complete Registration" />
      <div className="w-full max-w-md mx-auto">
        <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 animate-fadeIn">
          <form className="flex flex-col gap-6" onSubmit={submit}>
            <div className="grid gap-6">
              {/* Phone Number Field */}
              <div className="grid gap-2">
                <Label
                  htmlFor="phone_number"
                  className={`transition-colors duration-200 ${focusedField === "phone_number" ? "text-primary" : ""}`}
                >
                  Phone Number
                </Label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 z-10">
                    <Phone size={18} />
                  </div>
                  <PhoneInput
                    international
                    defaultCountry="US"
                    value={data.phone_number}
                    onChange={(value) => setData("phone_number", value || "")}
                    disabled={processing}
                    id="phone_number"
                    required
                    autoFocus
                    className="transition-all duration-200 border border-gray-300 rounded-md focus:border-primary focus:ring-2 focus:ring-primary/20 w-full pl-10"
                    onFocus={() => setFocusedField("phone_number")}
                    onBlur={() => setFocusedField(null)}
                  />
                </div>
                <InputError message={errors.phone_number} className="mt-2" />
              </div>

              {/* Address Field */}
              <div className="grid gap-2">
                <Label
                  htmlFor="address"
                  className={`transition-colors duration-200 ${focusedField === "address" ? "text-primary" : ""}`}
                >
                  Address
                </Label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                    <MapPin size={18} />
                  </div>
                  <Input
                    id="address"
                    type="text"
                    required
                    value={data.address}
                    onChange={(e) => setData("address", e.target.value)}
                    disabled={processing}
                    placeholder="Your full address"
                    className="pl-10 transition-all duration-200 border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20"
                    onFocus={() => setFocusedField("address")}
                    onBlur={() => setFocusedField(null)}
                  />
                </div>
                <InputError message={errors.address} className="mt-2" />
              </div>

              {/* Gender Selection */}
              <div className="grid gap-2">
                <Label
                  htmlFor="gender"
                  className={`transition-colors duration-200 ${focusedField === "gender" ? "text-primary" : ""}`}
                >
                  Gender
                </Label>
                <div className="grid grid-cols-3 gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    className={cn(
                      "flex flex-col items-center justify-center h-24 transition-all duration-200",
                      data.gender === "male" 
                        ? "border-primary bg-primary/5 text-primary" 
                        : "hover:border-primary/50"
                    )}
                    onClick={() => setData("gender", "male")}
                    disabled={processing}
                  >
                    <User size={24} className={data.gender === "male" ? "text-primary" : "text-gray-500"} />
                    <span className="mt-2">Male</span>
                    {data.gender === "male" && (
                      <div className="absolute top-2 right-2">
                        <Check size={16} className="text-primary" />
                      </div>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className={cn(
                      "flex flex-col items-center justify-center h-24 transition-all duration-200",
                      data.gender === "female" 
                        ? "border-primary bg-primary/5 text-primary" 
                        : "hover:border-primary/50"
                    )}
                    onClick={() => setData("gender", "female")}
                    disabled={processing}
                  >
                    <User size={24} className={data.gender === "female" ? "text-primary" : "text-gray-500"} />
                    <span className="mt-2">Female</span>
                    {data.gender === "female" && (
                      <div className="absolute top-2 right-2">
                        <Check size={16} className="text-primary" />
                      </div>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className={cn(
                      "flex flex-col items-center justify-center h-24 transition-all duration-200",
                      data.gender === "other" 
                        ? "border-primary bg-primary/5 text-primary" 
                        : "hover:border-primary/50"
                    )}
                    onClick={() => setData("gender", "other")}
                    disabled={processing}
                  >
                    <User size={24} className={data.gender === "other" ? "text-primary" : "text-gray-500"} />
                    <span className="mt-2">Other</span>
                    {data.gender === "other" && (
                      <div className="absolute top-2 right-2">
                        <Check size={16} className="text-primary" />
                      </div>
                    )}
                  </Button>
                </div>
                <InputError message={errors.gender} className="mt-2" />
              </div>

              <Button
                type="submit"
                className="mt-4 w-full cursor-pointer transition-all duration-200 hover:bg-primary/90 active:scale-[0.98]"
                disabled={processing}
              >
                {processing ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin mr-2" />
                    Completing registration...
                  </>
                ) : (
                  <>Complete Registration</>
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </AuthLayout>
  )
}
