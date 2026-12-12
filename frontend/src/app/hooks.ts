import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '@/app/store'

/** Typed `useDispatch` for the application store. */
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()

/** Typed `useSelector` for the application store. */
export const useAppSelector = useSelector.withTypes<RootState>()
