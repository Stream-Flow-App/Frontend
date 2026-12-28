import * as Yup from "yup"

// The same rule as on the server, everywhere a password is chosen
export const PASSWORD_HINT = "8 to 64 characters, with an uppercase letter, a lowercase letter and a special character."

export const newPassword = Yup.string()
  .required("Password is required")
  .min(8, "Password must be at least 8 characters")
  .max(64, "Password must not exceed 64 characters")
  .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>])/,
    "Password must contain an uppercase letter, a lowercase letter and a special character")

/** For the second field, called `password` in the first */
export const samePassword = Yup.string().oneOf([Yup.ref("password")], "Passwords do not match").required("Please confirm your password")
