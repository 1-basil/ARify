import BottleImg from '../images/Bottle.jpg'
import ChairImg from '../images/Rocking_Chair.png'
import TableImg from '../images/Small_round_table.png'
import PhoneImg from '../images/iphone_14_pro.jpg'

// `scale` corrects models that were not exported at 1 unit = 1 metre.
export const FEATURED_PRODUCTS = [
  {
    id: 'thermos-bottle',
    name: 'Thermos Bottle',
    category: 'Bottle',
    price: 900,
    image: BottleImg,
    modelUrl: '/models3d/thermos_final.glb',
    iosModelUrl: '/models3d/Thermos_-_Hydration_Bottle_24OZ.usdz',
    scale: 0.0002,
    isNew: true,
    description: 'A 24oz insulated bottle that keeps drinks at temperature wherever you take it.',
  },
  {
    id: 'iphone-14-pro',
    name: 'iPhone 14 Pro',
    category: 'Electronics',
    price: 73000,
    image: PhoneImg,
    modelUrl: '/models3d/iphone_14_pro_3d.glb',
    iosModelUrl: '/models3d/Iphone_14_Pro_3d_ios.usdz',
    description: 'Check the size and finish of the iPhone 14 Pro in your own hands before you buy.',
  },
  {
    id: 'rocking-chair',
    name: 'Rocking Chair',
    category: 'Household',
    price: 6900,
    image: ChairImg,
    modelUrl: '/models3d/Rocking_Chair_web.glb',
    iosModelUrl: '/models3d/Rocking_Chair.usdz',
    scale: 2,
    isNew: true,
    description: 'A classic rocking chair for a reading corner, balcony or nursery.',
  },
  {
    id: 'small-round-table',
    name: 'Small Round Table',
    category: 'Household',
    price: 700,
    image: TableImg,
    modelUrl: '/models3d/side_circle_table.glb',
    iosModelUrl: '/models3d/Side_Circle_Table.usdz',
    description: 'A compact round side table with a lower shelf, sized for small rooms.',
  },
]
