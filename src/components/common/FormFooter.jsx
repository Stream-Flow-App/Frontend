import { Button } from './Button'

/** The buttons under a form in a pop-up. `form` is the id of the form; onDelete adds a delete button for `what`. */
export default function FormFooter({ form, submit, isBusy = false, canSubmit = true, onClose, onDelete, what }) {
  return (
    <>
      {onDelete && (
        <Button kind="textDanger" onClick={onDelete} disabled={isBusy} className="mr-auto">
          <span>Delete<span className="hidden sm:inline"> {what}</span></span>
        </Button>
      )}
      <Button kind="secondary" onClick={onClose} disabled={isBusy}>Cancel</Button>
      <Button type="submit" form={form} disabled={!canSubmit} busy={isBusy}>{submit}</Button>
    </>
  )
}
