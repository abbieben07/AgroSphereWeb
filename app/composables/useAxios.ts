import error from '@/ts/error'

export default function useAxios() {
	return useNuxtApp().$api
}


export function useAxiosError(e: any) {
	return error(e)
}