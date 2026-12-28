import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Form, Formik } from 'formik'
import { KeyRound } from 'lucide-react'
import * as Yup from 'yup'
import { resetPassword } from '../../api/account'
import { newPassword, PASSWORD_HINT, samePassword } from '../../utils/passwordRule'
import { showErrorToast, showSuccessToast } from '../../utils/toast'
import { PageIntro } from '../common/Banner'
import { Button } from '../common/Button'
import { Card } from '../common/Card'
import { PasswordField } from '../common/Field'
import FormField from '../common/FormField'

const schema = Yup.object({ password: newPassword, confirmPassword: samePassword })

export default function ResetPasswordPage() {
  const [params] = useSearchParams()
  const token = params.get('resetToken')
  const navigate = useNavigate()

  useEffect(() => {
    if (token) return
    showErrorToast('Invalid or missing reset token')
    navigate('/')
  }, [token, navigate])
  if (!token) return null

  const onSubmit = async ({ password }, { setFieldError }) => {
    try {
      showSuccessToast(await resetPassword(token, password))
      navigate('/')
    } catch (error) {
      setFieldError('password', error.message)
    }
  }

  return (
    <div className="max-w-md mx-auto py-8">
      <PageIntro icon={KeyRound} title="Reset Your Password">Please enter your new password below.</PageIntro>
      <Card>
        <Formik initialValues={{ password: '', confirmPassword: '' }} validationSchema={schema} onSubmit={onSubmit}>
          {({ isSubmitting }) => (
            <Form noValidate className="space-y-4">
              <FormField as={PasswordField} name="password" label="New password" hint={PASSWORD_HINT} autoComplete="new-password" />
              <FormField as={PasswordField} name="confirmPassword" label="Confirm new password" autoComplete="new-password" />
              <Button type="submit" size="lg" full busy={isSubmitting}>{isSubmitting ? 'Resetting...' : 'Reset Password'}</Button>
            </Form>
          )}
        </Formik>
      </Card>
    </div>
  )
}
