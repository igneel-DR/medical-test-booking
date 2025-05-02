import { Head, useForm } from "@inertiajs/react"
import { LoaderCircle, User, Mail, Lock, Eye, EyeOff, CheckCircle2, XCircle, AlertCircle } from "lucide-react"
import { type FormEventHandler, useState, useEffect } from "react"

import InputError from "@/components/input-error"
import TextLink from "@/components/text-link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import AuthLayout from "@/layouts/auth-layout"

type RegisterForm = {
  name: string
  email: string
  password: string
  password_confirmation: string
  gender: string
}

interface RegisterProps {
  onClose?: () => void // Optional prop for modal closing
  asModal?: boolean // Optional prop to adjust rendering for modal
}

export default function Register({ onClose, asModal = false }: RegisterProps) {
  const { data, setData, post, processing, errors, reset } = useForm<Required<RegisterForm>>({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
    gender: "",
  })

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [passwordStrength, setPasswordStrength] = useState(0)
  const [focusedField, setFocusedField] = useState<string | null>(null)

  // Calculate password strength
  useEffect(() => {
    if (!data.password) {
      setPasswordStrength(0)
      return
    }

    let strength = 0
    // Length check
    if (data.password.length >= 8) strength += 1
    // Contains number
    if (/\d/.test(data.password)) strength += 1
    // Contains lowercase
    if (/[a-z]/.test(data.password)) strength += 1
    // Contains uppercase
    if (/[A-Z]/.test(data.password)) strength += 1
    // Contains special char
    if (/[^A-Za-z0-9]/.test(data.password)) strength += 1

    setPasswordStrength(strength)
  }, [data.password])

  const getStrengthLabel = () => {
    if (passwordStrength === 0) return ""
    if (passwordStrength <= 2) return "Weak"
    if (passwordStrength <= 4) return "Medium"
    return "Strong"
  }

  const getStrengthColor = () => {
    if (passwordStrength === 0) return "bg-gray-200"
    if (passwordStrength <= 2) return "bg-red-500"
    if (passwordStrength <= 4) return "bg-yellow-500"
    return "bg-green-500"
  }

  const submit: FormEventHandler = (e) => {
    e.preventDefault()
    post(route("register"), {
      onFinish: () => reset("password", "password_confirmation"),
      onSuccess: () => onClose && onClose(), // Close modal if onClose is provided
    })
  }

  const registerContent = (
    <>
      {!asModal && <Head title="Register" />}
      <form className="flex flex-col gap-6 animate-fadeIn" onSubmit={submit}>
        <div className="grid gap-6">
          <div className="grid gap-2">
            <Label
              htmlFor="name"
              className={`transition-colors duration-200 ${focusedField === "name" ? "text-primary" : ""}`}
            >
              Name
            </Label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                <User size={18} />
              </div>
              <Input
                id="name"
                type="text"
                required
                autoFocus
                tabIndex={1}
                autoComplete="name"
                value={data.name}
                onChange={(e) => setData("name", e.target.value)}
                disabled={processing}
                placeholder="Full name"
                className="pl-10 transition-all duration-200 border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20"
                onFocus={() => setFocusedField("name")}
                onBlur={() => setFocusedField(null)}
              />
            </div>
            <InputError message={errors.name} className="mt-2" />
          </div>

          <div className="grid gap-2">
            <Label
              htmlFor="email"
              className={`transition-colors duration-200 ${focusedField === "email" ? "text-primary" : ""}`}
            >
              Email address
            </Label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                <Mail size={18} />
              </div>
              <Input
                id="email"
                type="email"
                required
                tabIndex={2}
                autoComplete="email"
                value={data.email}
                onChange={(e) => setData("email", e.target.value)}
                disabled={processing}
                placeholder="email@example.com"
                className="pl-10 transition-all duration-200 border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20"
                onFocus={() => setFocusedField("email")}
                onBlur={() => setFocusedField(null)}
              />
            </div>
            <InputError message={errors.email} />
          </div>

          <div className="grid gap-2">
            <Label
              htmlFor="gender"
              className={`transition-colors duration-200 ${focusedField === "gender" ? "text-primary" : ""}`}
            >
              Gender
            </Label>
            <Select
              value={data.gender}
              onValueChange={(value) => setData("gender", value)}
              disabled={processing}
              onOpenChange={(open) => {
                if (open) setFocusedField("gender");
                else if (focusedField === "gender") setFocusedField(null);
              }}
            >
              <SelectTrigger 
                id="gender" 
                className="transition-all duration-200 border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <SelectValue placeholder="Select your gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
            <InputError message={errors.gender} />
          </div>

          <div className="grid gap-2">
            <Label
              htmlFor="password"
              className={`transition-colors duration-200 ${focusedField === "password" ? "text-primary" : ""}`}
            >
              Password
            </Label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                <Lock size={18} />
              </div>
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                tabIndex={4}
                autoComplete="new-password"
                value={data.password}
                onChange={(e) => setData("password", e.target.value)}
                disabled={processing}
                placeholder="Password"
                className="pl-10 pr-10 transition-all duration-200 border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20"
                onFocus={() => setFocusedField("password")}
                onBlur={() => setFocusedField(null)}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {data.password && (
              <div className="mt-2 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span>Password strength:</span>
                  <span
                    className={`
                                        font-medium
                                        ${passwordStrength <= 2 ? "text-red-500" : ""}
                                        ${passwordStrength > 2 && passwordStrength <= 4 ? "text-yellow-500" : ""}
                                        ${passwordStrength > 4 ? "text-green-500" : ""}
                                    `}
                  >
                    {getStrengthLabel()}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${getStrengthColor()} transition-all duration-300 ease-in-out`}
                    style={{ width: `${(passwordStrength / 5) * 100}%` }}
                  ></div>
                </div>

                <ul className="space-y-1 text-xs text-gray-500">
                  <li className="flex items-center gap-1">
                    {data.password.length >= 8 ? (
                      <CheckCircle2 size={14} className="text-green-500" />
                    ) : (
                      <XCircle size={14} className="text-red-500" />
                    )}
                    At least 8 characters
                  </li>
                  <li className="flex items-center gap-1">
                    {/[A-Z]/.test(data.password) ? (
                      <CheckCircle2 size={14} className="text-green-500" />
                    ) : (
                      <XCircle size={14} className="text-red-500" />
                    )}
                    Contains uppercase letter
                  </li>
                  <li className="flex items-center gap-1">
                    {/\d/.test(data.password) ? (
                      <CheckCircle2 size={14} className="text-green-500" />
                    ) : (
                      <XCircle size={14} className="text-red-500" />
                    )}
                    Contains number
                  </li>
                </ul>
              </div>
            )}

            <InputError message={errors.password} />
          </div>

          <div className="grid gap-2">
            <Label
              htmlFor="password_confirmation"
              className={`transition-colors duration-200 ${
                focusedField === "password_confirmation" ? "text-primary" : ""
              }`}
            >
              Confirm password
            </Label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                <Lock size={18} />
              </div>
              <Input
                id="password_confirmation"
                type={showConfirmPassword ? "text" : "password"}
                required
                tabIndex={5}
                autoComplete="new-password"
                value={data.password_confirmation}
                onChange={(e) => setData("password_confirmation", e.target.value)}
                disabled={processing}
                placeholder="Confirm password"
                className="pl-10 pr-10 transition-all duration-200 border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20"
                onFocus={() => setFocusedField("password_confirmation")}
                onBlur={() => setFocusedField(null)}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                tabIndex={-1}
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {data.password && data.password_confirmation && (
              <div className="flex items-center gap-1 mt-1 text-xs">
                {data.password === data.password_confirmation ? (
                  <>
                    <CheckCircle2 size={14} className="text-green-500" />
                    <span className="text-green-500">Passwords match</span>
                  </>
                ) : (
                  <>
                    <AlertCircle size={14} className="text-red-500" />
                    <span className="text-red-500">Passwords don't match</span>
                  </>
                )}
              </div>
            )}

            <InputError message={errors.password_confirmation} />
          </div>

          <Button
            type="submit"
            className="mt-2 w-full cursor-pointer transition-all duration-200 hover:bg-primary/90 active:scale-[0.98]"
            tabIndex={6}
            disabled={processing}
          >
            {processing ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin mr-2" />
                Creating account...
              </>
            ) : (
              <>Create account</>
            )}
          </Button>
          <Button 
            variant="outline" 
            className="w-full cursor-pointer transition-all duration-300 hover:shadow-md hover:translate-y-[-1px] active:translate-y-[1px]" 
            onClick={() => window.location.href = route('auth.google')}
            tabIndex={7}
          >
            <img src="/images/google.svg" alt="Google" className="w-4 h-4 mr-2" />
            Sign in with Google
          </Button>
        </div>

        <div className="text-muted-foreground text-center text-sm">
          Already have an account?{" "}
          <TextLink
            href={route("login")}
            tabIndex={8}
            className="text-sm text-primary hover:underline transition-colors duration-200"
          >
            Log in
          </TextLink>
        </div>
      </form>
    </>
  )

  return asModal ? (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Create an account</h2>
      <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">Enter your details below to create your account</p>
      {registerContent}
    </div>
  ) : (
    <AuthLayout title="Create an account" description="Enter your details below to create your account">
      {registerContent}
    </AuthLayout>
  )
}

