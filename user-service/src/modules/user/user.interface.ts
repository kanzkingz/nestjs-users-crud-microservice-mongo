export interface UserCreateBody {
  username: string
  password: string
  name?: string
  email?: string
  roles?: string[]
  status?: string
}

export interface UserUpdateBody {
  id: string
  name?: string
  email?: string
  mobile?: string
  location?: string
  avatar?: string
  password?: string
  roles?: string[]
  status?: string
}

export interface UserFindQuery {
  page?: number
  limit?: number
  search?: string
  role?: string
  status?: string
}

export interface ValidateLoginBody {
  username: string
  password: string
  // only allow login when the user has at least one of these roles
  roles?: string[]
}

export interface Paginated<T> {
  items: T[]
  total: number
  page: number
  limit: number
}
