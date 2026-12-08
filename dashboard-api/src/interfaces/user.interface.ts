export interface UserInterface {
  _id: string
  username: string
  name?: string
  email?: string
  mobile?: string
  location?: string
  avatar?: string
  roles: string[]
  status: string
  latestLogin?: string
  latestChangePassword?: string
  createdAt?: string
  updatedAt?: string
}

export interface Paginated<T> {
  items: T[]
  total: number
  page: number
  limit: number
}
