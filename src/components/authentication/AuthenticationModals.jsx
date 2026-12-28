import { useState, useEffect } from "react"
import { Formik, Field } from "formik"
import { useAuth } from "../../context/AuthContext"
import FormInput from "../common/FormInput"
import Modal from "../common/Modal"
import * as Yup from "yup"
import { Mail, Lock, User } from "lucide-react"
import { requestPasswordReset } from "../../utils/authUtils"
import { newPassword } from "../../utils/passwordRule"

const FormObserver = ({ values, onChange }) => {
  useEffect(() => {
    onChange(values)
  }, [values, onChange])
  return null
}

// Validation schemas (unchanged)
const signInSchema = Yup.object({
  email: Yup.string()
    .email("Please enter a valid email address")
    .required("Email is required"),
  // Only a new password has to follow the rule. An older one must still be able to sign in.
  password: Yup.string().required("Password is required")
})

const signUpSchema = Yup.object({
  username: Yup.string()
    .min(2, "Username must be at least 2 characters")
    .max(20, "Username must not exceed 20 characters")
    .required("Username is required"),
  email: Yup.string()
    .email("Please enter a valid email address")
    .required("Email is required"),
  password: newPassword,
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords do not match")
    .required("Please confirm your password")
})

const forgotPasswordSchema = Yup.object({
  email: Yup.string()
    .email("Please enter a valid email address")
    .required("Email is required")
})

export default function AuthenticationModals({ isOpen, onClose, initialMode, onAuthSuccess, showAuthToast }) {
  const { login, register, isLoading } = useAuth()
  const [mode, setMode] = useState(initialMode)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)

  useEffect(() => {
    setMode(initialMode)
  }, [initialMode])

  // Persistent form values using useState (unchanged)
  const [signInValues, setSignInValues] = useState({
    email: "",
    password: ""
  })

  const [signUpValues, setSignUpValues] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: ""
  })

  const [forgotPasswordValues, setForgotPasswordValues] = useState({
    email: ""
  })

  // Handle modal opening/closing animations (unchanged)
  useEffect(() => {
    if (isOpen) {
      setMode(initialMode)
    }
  }, [isOpen, initialMode])

  // Handle form submissions (unchanged)
  const handleSignInSubmit = async (values, { setSubmitting, setFieldError }) => {
    try {
      
      const result = await login({
        email: values.email,
        password: values.password
      }, rememberMe)
      
      if (result.success) {
        if (onAuthSuccess) {
          onAuthSuccess(result.user, false)
        }
        
        clearAllForms()
        handleClose()
      }
    } catch (error) {
      console.error('Sign in error:', error)
      
      if (error.message.includes('email') || error.message.includes('password')) {
        if (error.message.toLowerCase().includes('email')) {
          setFieldError('email', error.message)
        } else {
          setFieldError('password', error.message)
        }
      }
      
      if (showAuthToast) {
        showAuthToast(error.message, false)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleSignUpSubmit = async (values, { setSubmitting, setFieldError }) => {
    try {
      
      const userData = {
        username: values.username,
        email: values.email,
        password: values.password
      }
      
      const result = await register(userData, null)
      
      if (result.success) {
        if (onAuthSuccess) {
          onAuthSuccess(result.user, true)
        }
        
        clearAllForms()
        handleClose()
      }
    } catch (error) {
      console.error('Sign up error:', error)
      
      if (error.message.toLowerCase().includes('username')) {
        setFieldError('username', 'Username already exists')
      } else if (error.message.toLowerCase().includes('email')) {
        setFieldError('email', 'Email already exists')
      }
      
      if (showAuthToast) {
        showAuthToast(error.message, false)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleForgotPasswordSubmit = async (values, { setSubmitting, setFieldError }) => {
    try {
      const result = await requestPasswordReset(values.email)
      if (result.success) {
        if (showAuthToast) {
          showAuthToast(result.message, true)
        }
        clearAllForms()
        switchMode("signin")
      }
    } catch (error) {
      console.error('Forgot password error:', error)
      setFieldError('email', error.message)
      if (showAuthToast) {
        showAuthToast(error.message, false)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const switchMode = (newMode) => {
    setMode(newMode)
    setShowPassword(false)
    setShowConfirmPassword(false)
  }

  const handleClose = () => {
    setMode("signin")
    setShowPassword(false)
    setShowConfirmPassword(false)
    onClose()
  }

  const clearAllForms = () => {
    setSignInValues({
      email: "",
      password: ""
    })
    setSignUpValues({
      username: "",
      email: "",
      password: "",
      confirmPassword: ""
    })
    setForgotPasswordValues({
      email: ""
    })
  }

  if (!isOpen) return null

  return (
    <Modal
      title={mode === "signin" ? "Welcome Back" : mode === "signup" ? "Join StreamFlow" : "Reset Password"}
      onClose={handleClose}
      busy={isLoading}
    >
        {/* Sign In Form */}
        {mode === "signin" && (
          <div>
            <Formik
              initialValues={signInValues}
              validationSchema={signInSchema}
              onSubmit={handleSignInSubmit}
              enableReinitialize
            >
              {({ values, isSubmitting, handleSubmit }) => (
                <form noValidate onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                  <FormObserver values={values} onChange={setSignInValues} />
                    <Field name="email">
                      {({ field, form }) => (
                        <FormInput
                          field={field}
                          form={form}
                          type="email"
                          placeholder="Enter your email"
                          icon={Mail}
                        />
                      )}
                    </Field>

                    <Field name="password">
                      {({ field, form }) => (
                        <FormInput
                          field={field}
                          form={form}
                          placeholder="Enter your password"
                          icon={Lock}
                          showPasswordToggle
                          showPassword={showPassword}
                          onPasswordToggle={() => setShowPassword(!showPassword)}
                        />
                      )}
                    </Field>

                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 text-xs sm:text-sm text-gray-600 dark:text-gray-400 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="w-4 h-4 accent-purple-600"
                        />
                        Remember me
                      </label>
                      <button
                        type="button"
                        onClick={() => switchMode("forgot-password")}
                        className="text-xs sm:text-sm text-purple-600 dark:text-purple-400 hover:underline font-medium transition-colors"
                      >
                        Forgot Password?
                      </button>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting || isLoading}
                      className="btn-primary w-full !py-3 !mt-6"
                    >
                      {isSubmitting || isLoading ? "Signing In..." : "Sign In"}
                    </button>

                    <p className="text-center text-gray-600 dark:text-gray-400 text-xs sm:text-sm mt-3 sm:mt-4">
                      Don't have an account?{" "}
                      <button
                        type="button"
                        onClick={() => switchMode("signup")}
                        disabled={isSubmitting || isLoading}
                        className="text-purple-600 dark:text-purple-400 hover:underline font-semibold transition-colors disabled:opacity-50"
                      >
                        Sign up here
                      </button>
                    </p>
                  </form>
                )}
            </Formik>
          </div>
        )}

        {/* Sign Up Form */}
        {mode === "signup" && (
          <div>
            <Formik
              initialValues={signUpValues}
              validationSchema={signUpSchema}
              onSubmit={handleSignUpSubmit}
              enableReinitialize
            >
              {({ values, isSubmitting, handleSubmit }) => (
                  <form noValidate onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
                    <FormObserver values={values} onChange={setSignUpValues} />
                    <Field name="username">
                      {({ field, form }) => (
                        <FormInput
                          field={field}
                          form={form}
                          type="text"
                          placeholder="Choose a username"
                          icon={User}
                        />
                      )}
                    </Field>

                    <Field name="email">
                      {({ field, form }) => (
                        <FormInput
                          field={field}
                          form={form}
                          type="email"
                          placeholder="Enter your email"
                          icon={Mail}
                        />
                      )}
                    </Field>

                    <Field name="password">
                      {({ field, form }) => (
                        <FormInput
                          field={field}
                          form={form}
                          placeholder="Create a password"
                          icon={Lock}
                          showPasswordToggle
                          showPassword={showPassword}
                          onPasswordToggle={() => setShowPassword(!showPassword)}
                        />
                      )}
                    </Field>

                    <Field name="confirmPassword">
                      {({ field, form }) => (
                        <FormInput
                          field={field}
                          form={form}
                          placeholder="Confirm your password"
                          icon={Lock}
                          showPasswordToggle
                          showPassword={showConfirmPassword}
                          onPasswordToggle={() => setShowConfirmPassword(!showConfirmPassword)}
                        />
                      )}
                    </Field>

                    <button
                      type="submit"
                      disabled={isSubmitting || isLoading}
                      className="btn-primary w-full !py-3 !mt-6"
                    >
                      {isSubmitting || isLoading ? "Creating Account..." : "Create Account"}
                    </button>

                    <p className="text-center text-gray-600 dark:text-gray-400 text-xs sm:text-sm mt-3 sm:mt-4">
                      Already have an account?{" "}
                      <button
                        type="button"
                        onClick={() => switchMode("signin")}
                        disabled={isSubmitting || isLoading}
                        className="text-purple-600 dark:text-purple-400 hover:underline font-semibold transition-colors disabled:opacity-50"
                      >
                        Sign in here
                      </button>
                    </p>
                  </form>
                )}
            </Formik>
          </div>
        )}

        {/* Forgot Password Form */}
        {mode === "forgot-password" && (
          <div>
            <Formik
              initialValues={forgotPasswordValues}
              validationSchema={forgotPasswordSchema}
              onSubmit={handleForgotPasswordSubmit}
              enableReinitialize
            >
              {({ values, isSubmitting, handleSubmit }) => (
                  <form noValidate onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                    <FormObserver values={values} onChange={setForgotPasswordValues} />
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 text-center">
                      Enter your email address and we'll send you a link to reset your password.
                    </p>

                    <Field name="email">
                      {({ field, form }) => (
                        <FormInput
                          field={field}
                          form={form}
                          type="email"
                          placeholder="Enter your email"
                          icon={Mail}
                        />
                      )}
                    </Field>

                    <button
                      type="submit"
                      disabled={isSubmitting || isLoading}
                      className="btn-primary w-full !py-3 !mt-6"
                    >
                      {isSubmitting || isLoading ? "Sending..." : "Send Reset Link"}
                    </button>

                    <p className="text-center text-gray-600 dark:text-gray-400 text-xs sm:text-sm mt-3 sm:mt-4">
                      Remember your password?{" "}
                      <button
                        type="button"
                        onClick={() => switchMode("signin")}
                        disabled={isSubmitting || isLoading}
                        className="text-purple-600 dark:text-purple-400 hover:underline font-semibold transition-colors disabled:opacity-50"
                      >
                        Sign in
                      </button>
                    </p>
                  </form>
                )}
            </Formik>
          </div>
        )}
    </Modal>
  )
}
