import { use, useEffect, useRef, useState } from 'react'
import { AuthContext } from '@/app/providers/AuthContext'
import { type LoginMethod } from '@/entities/user/domain/dto/LoginAuth.dto'
import { UserEmail } from '@/entities/user/domain/value-objects/UserEmail'
import { UserPassword } from '@/entities/user/domain/value-objects/UserPassword'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { FEATURE_FLAGS } from '@/shared/config/featureFlags'

export function useLogin() {
	const {
		auth: { isLoginLoading, login }
	} = use(AuthContext)
	const isLdapEnabled = FEATURE_FLAGS.ldapLogin
	const [loginMethod, setLoginMethod] = useState<LoginMethod>('local')
	const [formData, setFormData] = useState<{
		userNameOrEmail: Primitives<UserEmail>
		password: Primitives<UserPassword>
	}>({
		userNameOrEmail: '',
		password: ''
	})
	const [errors, setErrors] = useState({ userNameOrEmail: '', password: '' })
	const [isPasswordVisible, setTogglePassword] = useState(false)
	const isPasswordFirstInput = useRef(true)
	const isEmailFirstInput = useRef(true)

	const handleToggleViewPassword = () => {
		setTogglePassword(!isPasswordVisible)
	}

	const handleMethodChange = (method: LoginMethod) => {
		if (!isLdapEnabled) return
		setLoginMethod(method)
		isPasswordFirstInput.current = true
		setErrors({ userNameOrEmail: '', password: '' })
	}

	const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		setFormData(prev => ({
			...prev,
			[event.target.name]: event.target.value
		}))
	}

	const handleSubmit = async (event: React.FormEvent) => {
		event?.preventDefault()
		event?.stopPropagation()
		await login({
			userNameOrEmail: formData.userNameOrEmail,
			password: formData.password,
			method: isLdapEnabled ? loginMethod : 'local'
		})
	}

	useEffect(() => {
		if (isEmailFirstInput.current || formData.userNameOrEmail === '') {
			isEmailFirstInput.current = !formData.userNameOrEmail.includes('@')
		}

		if (isPasswordFirstInput.current || formData.password === '') {
			isPasswordFirstInput.current = formData.password?.length <= UserPassword.HAS_MIN_LENGTH
		}

		const isEmailValid = isEmailFirstInput.current
			? true
			: UserEmail.isValid(formData.userNameOrEmail)
		const isPasswordValid =
			loginMethod === 'ldap' || isPasswordFirstInput.current
				? true
				: UserPassword.isValid(formData.password)

		setErrors(prev => ({
			...prev,
			userNameOrEmail: isEmailValid ? '' : UserEmail.invalidMessage(formData.userNameOrEmail),
			password: isPasswordValid ? '' : UserPassword.invalidMessage()
		}))

		return () => {
			setErrors({ userNameOrEmail: '', password: '' })
		}
	}, [formData.userNameOrEmail, formData.password, loginMethod])

	return {
		isLoginLoading,
		isLdapEnabled,
		loginMethod,
		handleMethodChange,
		errors,
		formData,
		handleToggleViewPassword,
		isPasswordVisible,
		handleChange,
		handleSubmit
	}
}
