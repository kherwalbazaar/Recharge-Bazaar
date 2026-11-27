"use client"

import React, { createContext, useEffect, useReducer, type ReactNode } from "react"
import { authService } from "../services/authService"

interface User {
  id: number
  email: string
  name: string
  role: string
  phone: string
}

interface AuthState {
  isLoading: boolean
  isSignedIn: boolean
  user: User | null
  error: string | null
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>
  register: (data: any) => Promise<void>
  logout: () => Promise<void>
  clearError: () => void
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

type Action =
  | { type: "RESTORE_TOKEN"; payload: { user: User | null } }
  | { type: "SIGN_IN"; payload: User }
  | { type: "SIGN_OUT" }
  | { type: "SIGN_UP"; payload: User }
  | { type: "ERROR"; payload: string }
  | { type: "CLEAR_ERROR" }
  | { type: "SET_LOADING"; payload: boolean }

const initialState: AuthState = {
  isLoading: true,
  isSignedIn: false,
  user: null,
  error: null,
}

const authReducer = (state: AuthState, action: Action): AuthState => {
  switch (action.type) {
    case "RESTORE_TOKEN":
      return {
        ...state,
        isLoading: false,
        isSignedIn: !!action.payload.user,
        user: action.payload.user,
      }
    case "SIGN_IN":
    case "SIGN_UP":
      return {
        ...state,
        isLoading: false,
        isSignedIn: true,
        user: action.payload,
        error: null,
      }
    case "SIGN_OUT":
      return {
        ...state,
        isLoading: false,
        isSignedIn: false,
        user: null,
      }
    case "ERROR":
      return {
        ...state,
        isLoading: false,
        error: action.payload,
      }
    case "CLEAR_ERROR":
      return {
        ...state,
        error: null,
      }
    case "SET_LOADING":
      return {
        ...state,
        isLoading: action.payload,
      }
    default:
      return state
  }
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(authReducer, initialState)

  useEffect(() => {
    const bootstrapAsync = async () => {
      try {
        const isAuth = await authService.isAuthenticated()
        if (isAuth) {
          const user = await authService.getCurrentUser()
          dispatch({ type: "RESTORE_TOKEN", payload: { user } })
        } else {
          dispatch({ type: "RESTORE_TOKEN", payload: { user: null } })
        }
      } catch (error) {
        console.error("Auth restoration failed", error)
        dispatch({ type: "RESTORE_TOKEN", payload: { user: null } })
      }
    }

    bootstrapAsync()
  }, [])

  const authContext: AuthContextType = {
    ...state,
    login: async (email: string, password: string) => {
      try {
        dispatch({ type: "SET_LOADING", payload: true })
        const response = await authService.login({ email, password })
        dispatch({ type: "SIGN_IN", payload: response.user })
      } catch (error: any) {
        const errorMessage = error.response?.data?.error || "Login failed"
        dispatch({ type: "ERROR", payload: errorMessage })
        throw error
      }
    },
    register: async (data: any) => {
      try {
        dispatch({ type: "SET_LOADING", payload: true })
        const response = await authService.register(data)
        dispatch({ type: "SIGN_UP", payload: response.user })
      } catch (error: any) {
        const errorMessage = error.response?.data?.error || "Registration failed"
        dispatch({ type: "ERROR", payload: errorMessage })
        throw error
      }
    },
    logout: async () => {
      try {
        await authService.logout()
        dispatch({ type: "SIGN_OUT" })
      } catch (error) {
        console.error("Logout error", error)
      }
    },
    clearError: () => {
      dispatch({ type: "CLEAR_ERROR" })
    },
  }

  return <AuthContext.Provider value={authContext}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = React.useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}
