/**
 * Composable: usePackages
 * Danh sách các gói VPS (hard-coded)
 */
export interface VpsPackage {
  id: string
  name: string
  cpu: string
  ram: string
  storage: string
  bandwidth: string
  price: number         // Giá VND
  priceLabel: string    // Giá hiển thị
  popular?: boolean     // Gói nổi bật
  features: string[]    // Tính năng bổ sung
}

const packages: VpsPackage[] = [
  {
    id: 'basic',
    name: 'VPS Basic',
    cpu: '1 vCPU',
    ram: '1 GB',
    storage: '20 GB SSD',
    bandwidth: 'Không giới hạn',
    price: 99000,
    priceLabel: '99,000',
    features: [
      'Uptime 99.9%',
      'Hỗ trợ IPv4',
      'Backup hàng tuần',
    ],
  },
  {
    id: 'standard',
    name: 'VPS Standard',
    cpu: '2 vCPU',
    ram: '4 GB',
    storage: '80 GB SSD',
    bandwidth: 'Không giới hạn',
    price: 149000,
    priceLabel: '149,000',
    popular: true,
    features: [
      'Uptime 99.9%',
      'Hỗ trợ IPv4 + IPv6',
      'Backup hàng ngày',
      'Snapshot miễn phí',
    ],
  },
  {
    id: 'pro',
    name: 'VPS Pro',
    cpu: '4 vCPU',
    ram: '8 GB',
    storage: '160 GB NVMe',
    bandwidth: 'Không giới hạn',
    price: 299000,
    priceLabel: '299,000',
    features: [
      'Uptime 99.99%',
      'Hỗ trợ IPv4 + IPv6',
      'Backup hàng ngày',
      'Snapshot miễn phí',
      'DDoS Protection',
    ],
  },
  {
    id: 'premium',
    name: 'VPS Premium',
    cpu: '8 vCPU',
    ram: '16 GB',
    storage: '320 GB NVMe',
    bandwidth: 'Không giới hạn',
    price: 599000,
    priceLabel: '599,000',
    features: [
      'Uptime 99.99%',
      'Hỗ trợ IPv4 + IPv6',
      'Backup realtime',
      'Snapshot miễn phí',
      'DDoS Protection',
      'Hỗ trợ 24/7 ưu tiên',
    ],
  },
]

export function usePackages() {
  /**
   * Tìm gói VPS theo ID
   */
  function getPackageById(id: string): VpsPackage | undefined {
    return packages.find((pkg) => pkg.id === id)
  }

  return {
    packages,
    getPackageById,
  }
}
