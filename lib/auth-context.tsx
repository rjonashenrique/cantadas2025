"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"

interface User {
  id: string
  name: string
  email: string
  bio?: string
  avatar_url?: string
  created_at?: string
  preferences?: {
    notifications: boolean
    newsletter: boolean
    darkMode: boolean
  }
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<boolean>
  register: (name: string, email: string, password: string) => Promise<boolean>
  logout: () => Promise<void>
  updateProfile: (updates: Partial<User>) => Promise<boolean>
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Load user from localStorage on mount
    try {
      const storedUser = localStorage.getItem("auth_user")
      if (storedUser) {
        setUser(JSON.parse(storedUser))
      }
    } catch (error) {
      console.error("Auth initialization error:", error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true)
    try {
      if (!email || !password) {
        setIsLoading(false)
        return false
      }

      const storedUsers = JSON.parse(localStorage.getItem("users") || "[]")
      const foundUser = storedUsers.find((u: any) => u.email === email && u.password === password)

      if (!foundUser) {
        setIsLoading(false)
        return false
      }

      const userData: User = {
        id: foundUser.id,
        name: foundUser.name,
        email: foundUser.email,
        bio: foundUser.bio,
        avatar_url: foundUser.avatar_url,
        created_at: foundUser.created_at,
        preferences: foundUser.preferences,
      }

      setUser(userData)
      localStorage.setItem("auth_user", JSON.stringify(userData))
      localStorage.setItem("auth_token", `token_${foundUser.id}`)
      setIsLoading(false)
      return true
    } catch (error) {
      console.error("Login error:", error)
      setIsLoading(false)
      return false
    }
  }

  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    setIsLoading(true)
    try {
      if (!name || !email || !password) {
        setIsLoading(false)
        return false
      }

      const storedUsers = JSON.parse(localStorage.getItem("users") || "[]")

      if (storedUsers.some((u: any) => u.email === email)) {
        setIsLoading(false)
        return false
      }

      const newUser = {
        id: `user_${Date.now()}`,
        name,
        email,
        password,
        bio: "",
        avatar_url: "",
        created_at: new Date().toISOString(),
        preferences: {
          notifications: true,
          newsletter: true,
          darkMode: false,
        },
      }

      storedUsers.push(newUser)
      localStorage.setItem("users", JSON.stringify(storedUsers))

      const userData: User = {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        bio: newUser.bio,
        avatar_url: newUser.avatar_url,
        created_at: newUser.created_at,
        preferences: newUser.preferences,
      }

      setUser(userData)
      localStorage.setItem("auth_user", JSON.stringify(userData))
      localStorage.setItem("auth_token", `token_${newUser.id}`)
      setIsLoading(false)
      return true
    } catch (error) {
      console.error("Registration error:", error)
      setIsLoading(false)
      return false
    }
  }

  const logout = async () => {
    setUser(null)
    localStorage.removeItem("auth_user")
    localStorage.removeItem("auth_token")
  }

  const updateProfile = async (updates: Partial<User>): Promise<boolean> => {
    if (!user) return false

    try {
      const updatedUser = { ...user, ...updates }
      setUser(updatedUser)
      localStorage.setItem("auth_user", JSON.stringify(updatedUser))

      // Update users array
      const storedUsers = JSON.parse(localStorage.getItem("users") || "[]")
      const userIndex = storedUsers.findIndex((u: any) => u.id === user.id)
      if (userIndex !== -1) {
        storedUsers[userIndex] = { ...storedUsers[userIndex], ...updates }
        localStorage.setItem("users", JSON.stringify(storedUsers))
      }

      window.dispatchEvent(new Event("user-updated"))
      return true
    } catch (error) {
      console.error("Update profile error:", error)
      return false
    }
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateProfile, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

interface User {
  id: string
  name: string
  email: string
  bio?: string
  avatar_url?: string
  created_at?: string
  preferences?: {
    notifications: boolean
    newsletter: boolean
    darkMode: boolean
  }
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<boolean>
  register: (name: string, email: string, password: string) => Promise<boolean>
  logout: () => Promise<void>
  updateProfile: (updates: Partial<User>) => Promise<boolean>
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        if (supabase) {
          const {
            data: { session },
          } = await supabase.auth.getSession()

          if (session?.user) {
            // Fetch profile from database
            const { data: profile } = await supabase.from("profiles").select("*").eq("id", session.user.id).single()

            if (profile) {
              const userData: User = {
                id: profile.id,
                name: profile.name || session.user.email?.split("@")[0] || "",
                email: profile.email || session.user.email || "",
                bio: profile.bio,
                avatar_url: profile.avatar_url,
                created_at: profile.created_at,
                preferences: profile.preferences,
              }
              setUser(userData)
              localStorage.setItem("auth_user", JSON.stringify(userData))
            }
          }

          // Listen for auth changes
          const {
            data: { subscription },
          } = supabase.auth.onAuthStateChange(async (event, session) => {
            if (event === "SIGNED_IN" && session?.user) {
              const { data: profile } = await supabase.from("profiles").select("*").eq("id", session.user.id).single()

              if (profile) {
                const userData: User = {
                  id: profile.id,
                  name: profile.name || session.user.email?.split("@")[0] || "",
                  email: profile.email || session.user.email || "",
                  bio: profile.bio,
                  avatar_url: profile.avatar_url,
                  created_at: profile.created_at,
                  preferences: profile.preferences,
                }
                setUser(userData)
                localStorage.setItem("auth_user", JSON.stringify(userData))
              }
            } else if (event === "SIGNED_OUT") {
              setUser(null)
              localStorage.removeItem("auth_user")
            }
          })

          setIsLoading(false)
          return () => subscription.unsubscribe()
        } else {
          // Fallback to localStorage
          const storedUser = localStorage.getItem("auth_user")
          if (storedUser) {
            setUser(JSON.parse(storedUser))
          }
        }
      } catch (error) {
        console.error("Auth initialization error:", error)
        // Fallback to localStorage on error
        const storedUser = localStorage.getItem("auth_user")
        if (storedUser) {
          setUser(JSON.parse(storedUser))
        }
      } finally {
        setIsLoading(false)
      }
    }

    initializeAuth()
  }, [supabase])

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true)
    try {
      if (!email || !password) {
        console.error("Email and password required")
        setIsLoading(false)
        return false
      }

      if (supabase) {
        try {
          const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
          })

          if (error) {
            console.error("Supabase login error:", error.message)
            // Fall through to localStorage
          } else if (data.user) {
            // Fetch profile from database
            const { data: profile } = await supabase.from("profiles").select("*").eq("id", data.user.id).single()

            const userData: User = {
              id: data.user.id,
              name: profile?.name || data.user.email?.split("@")[0] || "",
              email: data.user.email || "",
              bio: profile?.bio,
              avatar_url: profile?.avatar_url,
              created_at: profile?.created_at,
              preferences: profile?.preferences,
            }

            setUser(userData)
            localStorage.setItem("auth_user", JSON.stringify(userData))
            setIsLoading(false)
            return true
          }
        } catch (supabaseError) {
          console.error("Supabase connection error:", supabaseError)
          // Fall through to localStorage
        }
      }

      // Fallback to localStorage
      const storedUsers = JSON.parse(localStorage.getItem("users") || "[]")
      const foundUser = storedUsers.find((u: any) => u.email === email && u.password === password)

      if (!foundUser) {
        console.error("Invalid email or password")
        setIsLoading(false)
        return false
      }

      const userData: User = {
        id: foundUser.id,
        name: foundUser.name,
        email: foundUser.email,
        bio: foundUser.bio,
        avatar_url: foundUser.avatar_url,
        created_at: foundUser.created_at,
        preferences: foundUser.preferences,
      }

      setUser(userData)
      localStorage.setItem("auth_user", JSON.stringify(userData))
      localStorage.setItem("auth_token", `token_${foundUser.id}`)
      setIsLoading(false)
      return true
    } catch (error) {
      console.error("Login error:", error)
      setIsLoading(false)
      return false
    }
  }

  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    setIsLoading(true)
    try {
      if (!name || !email || !password) {
        console.error("All fields required")
        setIsLoading(false)
        return false
      }

      let registrationSuccess = false

      if (supabase) {
        try {
          const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || window.location.origin,
              data: {
                name,
              },
            },
          })

          if (error) {
            console.error("Supabase registration error:", error.message)
            // Fall through to localStorage
          } else if (data.user) {
            // Update profile with name
            await supabase.from("profiles").upsert({
              id: data.user.id,
              name,
              email,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            })

            const userData: User = {
              id: data.user.id,
              name,
              email,
              created_at: new Date().toISOString(),
              preferences: {
                notifications: true,
                newsletter: true,
                darkMode: false,
              },
            }

            setUser(userData)
            localStorage.setItem("auth_user", JSON.stringify(userData))
            setIsLoading(false)
            return true
          }
        } catch (supabaseError) {
          console.error("Supabase connection error:", supabaseError)
          // Fall through to localStorage
        }
      }

      // Fallback to localStorage
      const storedUsers = JSON.parse(localStorage.getItem("users") || "[]")

      if (storedUsers.some((u: any) => u.email === email)) {
        console.error("Email already registered")
        setIsLoading(false)
        return false
      }

      const newUser = {
        id: `user_${Date.now()}`,
        name,
        email,
        password,
        bio: "",
        avatar_url: "",
        created_at: new Date().toISOString(),
        preferences: {
          notifications: true,
          newsletter: true,
          darkMode: false,
        },
      }

      storedUsers.push(newUser)
      localStorage.setItem("users", JSON.stringify(storedUsers))

      const userData: User = {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        bio: newUser.bio,
        avatar_url: newUser.avatar_url,
        created_at: newUser.created_at,
        preferences: newUser.preferences,
      }

      setUser(userData)
      localStorage.setItem("auth_user", JSON.stringify(userData))
      localStorage.setItem("auth_token", `token_${newUser.id}`)
      setIsLoading(false)
      return true
    } catch (error) {
      console.error("Registration error:", error)
      setIsLoading(false)
      return false
    }
  }

  const logout = async () => {
    if (supabase) {
      await supabase.auth.signOut()
    }
    setUser(null)
    localStorage.removeItem("auth_user")
    localStorage.removeItem("auth_token")
  }

  const updateProfile = async (updates: Partial<User>): Promise<boolean> => {
    if (!user) return false

    try {
      if (supabase) {
        const { error } = await supabase
          .from("profiles")
          .update({
            name: updates.name,
            bio: updates.bio,
            avatar_url: updates.avatar_url,
            preferences: updates.preferences,
            updated_at: new Date().toISOString(),
          })
          .eq("id", user.id)

        if (error) {
          console.error("Supabase update error:", error.message)
          // Continue with localStorage update as fallback
        }
      }

      // Update local state and localStorage
      const updatedUser = { ...user, ...updates }
      setUser(updatedUser)
      localStorage.setItem("auth_user", JSON.stringify(updatedUser))

      // Update localStorage users array (for localStorage-only mode)
      const storedUsers = JSON.parse(localStorage.getItem("users") || "[]")
      const userIndex = storedUsers.findIndex((u: any) => u.id === user.id)

      if (userIndex !== -1) {
        storedUsers[userIndex] = { ...storedUsers[userIndex], ...updates }
        localStorage.setItem("users", JSON.stringify(storedUsers))
      }

      window.dispatchEvent(new Event("user-updated"))
      return true
    } catch (error) {
      console.error("Update profile error:", error)
      return false
    }
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateProfile, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
