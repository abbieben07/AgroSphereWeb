import md5 from 'md5'

export default function useGravatar() {
	const apiKey = import.meta.env.VITE_GRAVATAR_API

	function getGravatarUrl(email: string, size = 80): string {
		const hash = md5(email.trim().toLowerCase())
		return `https://www.gravatar.com/avatar/${hash}?s=${size}&d=identicon&r=g&apiKey=${apiKey}`
	}

	return { getGravatarUrl }
}
