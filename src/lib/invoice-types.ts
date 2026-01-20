import { format, startOfDay } from 'date-fns';

export interface Person {
  name: string;
  email: string;
  phone: string;
  address: string;
  npwp?: string; // Menambahkan field optional untuk NPWP
}

export interface InvoiceItem {
  description: string
  quantity: number
  price: number
}

export interface InvoiceContact {
  name: string
  email: string
  phone: string
  address: string
  npwp?: string // Menambahkan field optional untuk NPWP
}

export interface InvoicePayment {
  bank: string
  accountNumber: string
  accountName: string
}

// Theme color definitions
export interface InvoiceTheme {
  id: string
  name: string
  primary: [number, number, number]      // RGB for main color
  accent: [number, number, number]       // RGB for accent color
  tableHeader: [number, number, number]  // RGB for table header background
  ornamentStyle: 'bars' | 'diagonal' | 'elegant' | 'wave' | 'minimal'  // Ornament style
}

export const invoiceThemes: InvoiceTheme[] = [
  {
    id: 'blue',
    name: 'Professional Blue',
    primary: [41, 65, 114],
    accent: [59, 130, 246],
    tableHeader: [241, 245, 249],
    ornamentStyle: 'bars'
  },
  {
    id: 'green',
    name: 'Emerald Green',
    primary: [5, 102, 68],
    accent: [16, 185, 129],
    tableHeader: [236, 253, 245],
    ornamentStyle: 'diagonal'
  },
  {
    id: 'purple',
    name: 'Royal Purple',
    primary: [88, 28, 135],
    accent: [168, 85, 247],
    tableHeader: [250, 245, 255],
    ornamentStyle: 'elegant'
  },
  {
    id: 'orange',
    name: 'Sunset Orange',
    primary: [154, 52, 18],
    accent: [249, 115, 22],
    tableHeader: [255, 247, 237],
    ornamentStyle: 'wave'
  },
  {
    id: 'gray',
    name: 'Minimalist Gray',
    primary: [55, 65, 81],
    accent: [107, 114, 128],
    tableHeader: [243, 244, 246],
    ornamentStyle: 'minimal'
  }
]

export interface Invoice {
  number: string
  date: string
  dueDate: string
  from: InvoiceContact
  to: InvoiceContact
  items: InvoiceItem[]
  payment: InvoicePayment
  notes: string
  tax: number // Add tax percentage field
  themeId: string // Theme selection
}

export const defaultInvoice: Invoice = {
  number: `INV-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}-001`,
  // Ubah nilai default tanggal faktur - misalnya untuk menetapkan tanggal hari ini
  date: format(startOfDay(new Date()), 'yyyy-MM-dd'),
  // Ubah nilai default tanggal jatuh tempo - misalnya untuk menetapkan 30 hari dari sekarang
  dueDate: format(startOfDay(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)), 'yyyy-MM-dd'),
  from: {
    name: "",
    email: "",
    phone: "",
    address: ""
  },
  to: {
    name: "",
    email: "",
    phone: "",
    address: ""
  },
  items: [
    {
      description: "",
      quantity: 1,
      price: 0
    }
  ],
  payment: {
    bank: "",
    accountNumber: "",
    accountName: ""
  },
  notes: "",
  tax: 0, // Default to 0% tax
  themeId: 'blue' // Default theme
}

export const dummyInvoice: Invoice = {
  number: `INV-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}-001`,
  date: new Date().toISOString().split('T')[0],
  dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  from: {
    name: 'Alvin Maulana Rhusuli',
    email: 'maulanaalvin@gmail.com',
    phone: '081234567890',
    address: 'Jl. Raya Kuta No. 123, Kuta, Bali 80361',
    npwp: '00.000.000.0-000.000'
  },
  to: {
    name: 'Bank Indonesia Bali',
    email: '-',
    phone: '-',
    address: 'Jl. Letda Tantular No.4, Dangin Puri Klod, Kec. Denpasar Tim., Kota Denpasar, Bali 80234'
  },
  items: [
    { description: 'Website Development', quantity: 1, price: 5000000 },
  ],
  payment: {
    bank: 'Bank BCA',
    accountNumber: '6955112702',
    accountName: 'Alvin Maulana Rhusuli'
  },
  notes: 'Pembayaran paling lambat 14 hari setelah faktur diterima. Terima kasih atas kerjasamanya.',
  tax: 11, // Set 11% tax for dummy invoice (common rate in Indonesia)
  themeId: 'blue' // Default theme
}
