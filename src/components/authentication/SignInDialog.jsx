import { useState } from 'react'
import { Form, Formik } from 'formik'
import { Mail, User } from 'lucide-react'
import * as Yup from 'yup'
import { requestPasswordReset } from '../../api/account'
import { useAuth } from '../../context/useAuth'
import { useWindowEvent } from '../../hooks/useWindowEvent'
import { SIGN_IN_ASKED } from '../../utils/events'
import { newPassword, samePassword } from '../../utils/passwordRule'
import { showSuccessToast } from '../../utils/toast'
import { Button } from '../common/Button'
import { Checkbox, PasswordField } from '../common/Field'
import FormField from '../common/FormField'
import Modal from '../common/Modal'
import { Note } from '../common/Text'

const email = Yup.string().email('Please enter a valid email address').required('Email is required')
const EMPTY = { username: '', email: '', password: '', confirmPassword: '', remember: true }

/** The three forms. A refusal of the server shows under the field `errorAt`. */
const MODES = {
  signin: {
    title: 'Welcome Back',
    submit: ['Sign In', 'Signing In...'],
    errorAt: 'password',
    // Only a new password has to follow the rule. An older one must still be able to sign in.
    schema: Yup.object({ email, password: Yup.string().required('Password is required') }),
    other: { mode: 'signup', question: "Don't have an account?", link: 'Sign up here' },
  },
  signup: {
    title: 'Join StreamFlow',
    submit: ['Create Account', 'Creating Account...'],
    errorAt: 'email',
    schema: Yup.object({
      username: Yup.string().min(2, 'Username must be at least 2 characters').max(20, 'Username must not exceed 20 characters').required('Username is required'),
      email,
      password: newPassword,
      confirmPassword: samePassword,
    }),
    other: { mode: 'signin', question: 'Already have an account?', link: 'Sign in here' },
  },
  forgot: {
    title: 'Reset Password',
    submit: ['Send Reset Link', 'Sending...'],
    errorAt: 'email',
    schema: Yup.object({ email }),
    other: { mode: 'signin', question: 'Remember your password?', link: 'Sign in' },
  },
}

/** Opens when any part of the page calls askToSignIn(). */
export default function SignInDialog() {
  const { login, register } = useAuth()
  const [mode, setMode] = useState(null)
  useWindowEvent(SIGN_IN_ASKED, ({ detail }) => setMode(detail))
  if (!mode) return null

  const { title, submit, errorAt, schema, other } = MODES[mode]
  const close = () => setMode(null)

  const send = {
    signin: async (values) => {
      const user = await login(values, values.remember)
      showSuccessToast(`Welcome back, ${user.username}!`)
      close()
    },
    signup: async (values) => {
      const user = await register(values)
      showSuccessToast(`Welcome to StreamFlow, ${user.username}!`)
      close()
    },
    forgot: async (values) => {
      showSuccessToast(await requestPasswordReset(values.email))
      setMode('signin')
    },
  }[mode]

  const onSubmit = async (values, { setFieldError }) => {
    try {
      await send(values)
    } catch (error) {
      setFieldError(errorAt, error.message)
    }
  }

  return (
    <Formik initialValues={EMPTY} validationSchema={schema} onSubmit={onSubmit}>
      {({ values, isSubmitting, setErrors, setTouched, setFieldValue }) => {
        const goTo = (next) => {
          setErrors({})
          setTouched({}, false)
          setMode(next)
        }
        return (
          <Modal title={title} onClose={close} busy={isSubmitting}>
            <Form noValidate className="space-y-4">
              {mode === 'forgot' && <Note>Enter your email address and we&apos;ll send you a link to reset your password.</Note>}
              {mode === 'signup' && <FormField name="username" label="Username" placeholder="Choose a username" start={User} autoComplete="username" />}
              <FormField name="email" type="email" label="Email" placeholder="Enter your email" start={Mail} autoComplete="email" />
              {mode !== 'forgot' && (
                <FormField as={PasswordField} name="password" label="Password" placeholder={mode === 'signup' ? 'Create a password' : 'Enter your password'} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} />
              )}
              {mode === 'signup' && <FormField as={PasswordField} name="confirmPassword" label="Confirm Password" placeholder="Confirm your password" autoComplete="new-password" />}
              {mode === 'signin' && (
                <div className="flex items-center justify-between gap-3">
                  <Checkbox checked={values.remember} onChange={(on) => setFieldValue('remember', on)}>Remember me</Checkbox>
                  <Button kind="text" size="sm" onClick={() => goTo('forgot')}>Forgot Password?</Button>
                </div>
              )}
              <Button type="submit" size="lg" full busy={isSubmitting}>{submit[Number(isSubmitting)]}</Button>
              <Note className="text-center">{other.question} <Button kind="text" size="inline" onClick={() => goTo(other.mode)} disabled={isSubmitting}>{other.link}</Button></Note>
            </Form>
          </Modal>
        )
      }}
    </Formik>
  )
}
