import { Head, useForm } from "@inertiajs/react"
import { LoaderCircle, Mail, Lock, LogIn, Eye, EyeOff } from "lucide-react"
import { type FormEventHandler, useState } from "react"

import TextLink from "@/components/text-link"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import AuthLayout from "@/layouts/auth-layout"
import { toast, Toaster } from "sonner"

type LoginForm = {
  email: string
  password: string
  remember: boolean
}

interface LoginProps {
  status?: string
  canResetPassword: boolean
  onClose?: () => void
  asModal?: boolean
}

export default function Login({ status, canResetPassword, onClose, asModal = false }: LoginProps) {
  const { data, setData, post, processing, errors, reset } = useForm<Required<LoginForm>>({
    email: "",
    password: "",
    remember: false,
  })

  const [showPassword, setShowPassword] = useState(false)
  const [formFocused, setFormFocused] = useState<string | null>(null)

  const submit: FormEventHandler = (e) => {
    e.preventDefault()
    post(route("login"), {
      onFinish: () => reset("password"),
      onSuccess: () => {
        onClose && onClose()
      },
      onError: (errors) => {
        if (errors.email) {
          toast.error(errors.email)
        }
      }
    })
  }

  const loginContent = (
    <>
      {!asModal && <Head title="Log in" />}
      {status && (
        <div className="mb-6 rounded-lg bg-green-50 p-4 text-sm text-green-600 dark:bg-green-900/20 dark:text-green-400 transition-all duration-300 animate-fadeIn">
          {status}
        </div>
      )}

      <form
        className="flex flex-col gap-6"
        onSubmit={submit}
        onFocus={() => setFormFocused("form")}
        onBlur={() => setFormFocused(null)}
      >
        <div className="grid gap-6">
          <div className="grid gap-2">
            <Label
              htmlFor="email"
              className={`transition-all duration-200 ${formFocused === "email" ? "text-primary" : ""}`}
            >
              Email address
            </Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                required
                autoFocus
                tabIndex={1}
                autoComplete="email"
                value={data.email}
                onChange={(e) => setData("email", e.target.value)}
                placeholder="email@example.com"
                className="pl-10 transition-all duration-200 border-muted-foreground/20 focus:border-primary"
                onFocus={() => setFormFocused("email")}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <div className="flex items-center">
              <Label
                htmlFor="password"
                className={`transition-all duration-200 ${formFocused === "password" ? "text-primary" : ""}`}
              >
                Password
              </Label>
              {canResetPassword && (
                <TextLink
                  href={route("password.request")}
                  className="ml-auto text-sm text-primary hover:underline hover:text-primary/80 transition-colors duration-200"
                  tabIndex={5}
                >
                  Forgot password?
                </TextLink>
              )}
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                tabIndex={2}
                autoComplete="current-password"
                value={data.password}
                onChange={(e) => setData("password", e.target.value)}
                placeholder="Password"
                className="pl-10 pr-10 transition-all duration-200 border-muted-foreground/20 focus:border-primary"
                onFocus={() => setFormFocused("password")}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Checkbox
              id="remember"
              name="remember"
              checked={data.remember}
              onClick={() => setData("remember", !data.remember)}
              tabIndex={3}
              className="data-[state=checked]:bg-primary data-[state=checked]:border-primary transition-colors duration-200"
            />
            <Label htmlFor="remember" className="text-sm cursor-pointer select-none">
              Remember me
            </Label>
          </div>

          <Button
            type="submit"
            className="mt-4 w-full cursor-pointer transition-all duration-300 hover:shadow-md hover:translate-y-[-1px] active:translate-y-[1px]"
            tabIndex={4}
          >
            {processing ? <LoaderCircle className="h-4 w-4 animate-spin mr-2" /> : <LogIn className="h-4 w-4 mr-2" />}
            {processing ? "Logging in..." : "Log in"}
          </Button>
          <Button 
            variant="outline" 
            className="w-full cursor-pointer transition-all duration-300 hover:shadow-md hover:translate-y-[-1px] active:translate-y-[1px]" 
            onClick={() => window.location.href = route('auth.google')}
            tabIndex={5}
          >
            <img src="/images/google.svg" alt="Google" className="w-4 h-4 mr-2" />
            Sign in with Google
          </Button>
        </div>

        <div className="text-muted-foreground text-center text-sm">
          Don't have an account?{" "}
          <TextLink
            href={route("register")}
            tabIndex={5}
            className="text-sm text-primary hover:underline hover:text-primary/80 transition-colors duration-200 font-medium"
          >
            Sign up
          </TextLink>
        </div>
      </form>
    </>
  )

 return (
  <>
    {asModal ? (
      <div className="p-6 animate-fadeIn">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Welcome back</h2>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">Enter your credentials to access your account</p>
        {loginContent}
      </div>
    ) : (
      <>
        <Toaster position="bottom-right" />
        <AuthLayout title="Welcome back" description="Enter your credentials to access your account">
          <div className="animate-fadeIn">{loginContent}</div>
        </AuthLayout>
      </>
    )}
  </>
);

}

