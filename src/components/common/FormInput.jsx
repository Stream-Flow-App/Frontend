import { Eye, EyeOff } from "lucide-react"

export default function FormInput({
    field,
    form,
    type = "text",
    placeholder,
    icon: Icon,
    showPasswordToggle,
    showPassword,
    onPasswordToggle,
    ...props
}) {
    const hasError = form.errors[field.name] && form.touched[field.name]
    return (
        <div className="space-y-1 sm:space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {field.name === 'confirmPassword' ? 'Confirm Password' :
                    field.name.charAt(0).toUpperCase() + field.name.slice(1)}
            </label>
            <div className="relative">
                <Icon className="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
                <input
                    {...field}
                    {...props}
                    type={showPasswordToggle ? (showPassword ? "text" : "password") : type}
                    placeholder={placeholder}
                    className={`w-full pl-8 sm:pl-10 ${showPasswordToggle ? 'pr-10 sm:pr-12' : 'pr-3 sm:pr-4'} py-2.5 sm:py-3 bg-gray-50 dark:bg-white/5 rounded-xl border transition-all duration-300 focus:outline-none text-base sm:text-sm ${hasError
                        ? "border-red-500" 
                        : "border-gray-300 dark:border-white/10 focus:border-purple-500 dark:focus:border-purple-500"
                        }`}
                />
                
                {showPasswordToggle && (
                    <button
                        type="button"
                        onClick={onPasswordToggle}
                        className="absolute right-2 sm:right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors p-1"
                    >
                        {showPassword ? <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Eye className="w-4 h-4 sm:w-5 sm:h-5" />}
                    </button>
                )}
            </div>
            {hasError && (
                <p className="text-red-500 text-xs sm:text-sm mt-0.5 sm:mt-1">{form.errors[field.name]}</p>
            )}
        </div>
    )
}