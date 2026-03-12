export interface UserAddress {
  id: string;
  userId: string;
  label: string | null;
  zone: string | null;
  street: string | null;
  address: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserAddressListResult {
  items: UserAddress[];
  total: number;
}
