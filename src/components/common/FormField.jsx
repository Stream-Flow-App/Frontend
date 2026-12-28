import { useField } from 'formik'
import { TextField } from './Field'

/** A field of a Formik form. `as` is one of the parts in Field.jsx. */
export default function FormField({ as = TextField, name, ...props }) {
  const Control = as
  const [field, { touched, error }] = useField(name)
  return <Control {...field} {...props} error={touched ? error : undefined} />
}
