import nausnice011 from '../assets/products/nausnice-01-1.jpg';
import nausnice012 from '../assets/products/nausnice-01-2.jpg';
import nausnice021 from '../assets/products/nausnice-02-1.jpg';
import nausnice031 from '../assets/products/nausnice-03-1.jpg';
import nausnice041 from '../assets/products/nausnice-04-1.jpg';
import nausnice051 from '../assets/products/nausnice-05-1.jpg';
import nausnice061 from '../assets/products/nausnice-06-1.jpg';
import nausnice062 from '../assets/products/nausnice-06-2.jpg';
import nausnice063 from '../assets/products/nausnice-06-3.jpg';
import nausnice071 from '../assets/products/nausnice-07-1.jpg';
import nausnice081 from '../assets/products/nausnice-08-1.jpg';
import nausnice091 from '../assets/products/nausnice-09-1.jpg';
import nausnice101 from '../assets/products/nausnice-10-1.jpg';
import nausnice102 from '../assets/products/nausnice-10-2.jpg';

export const products = [
  {
    id: '1',
    name: 'Božićne naušnice',
    description: 'Ručno izrađene naušnice s motivom božićnog drvca.',
    price: 15,
    images: [nausnice011, nausnice012],
    customizable: true,
    available: true,
  },
  {
    id: '2',
    name: 'Zlatni krugovi',
    description: 'Elegantne viseće naušnice sa zlatnim detaljima.',
    price: 17,
    images: [nausnice021],
    customizable: true,
    available: true,
  },
  {
    id: '3',
    name: 'Tirkizni krugovi',
    description: 'Ručno izrađene naušnice u tirkiznoj boji.',
    price: 18,
    images: [nausnice031],
    customizable: true,
    available: true,
  },
  {
    id: '4',
    name: 'Crvene naušnice',
    description: 'Moderne crvene naušnice sa zlatnim detaljima.',
    price: 16,
    images: [nausnice041],
    customizable: true,
    available: true,
  },
  {
    id: '5',
    name: 'Ružičaste naušnice',
    description: 'Viseće naušnice u izražajnoj ružičastoj boji.',
    price: 15,
    images: [nausnice051],
    customizable: true,
    available: true,
  },
  {
    id: '6',
    name: 'Cvjetna kolekcija',
    description: 'Naušnice s motivima listova i cvijeća.',
    price: 19,
    images: [nausnice061, nausnice062, nausnice063],
    customizable: true,
    available: true,
  },
  {
    id: '7',
    name: 'Crne minimalističke naušnice',
    description: 'Jednostavne okrugle naušnice u crnoj boji.',
    price: 12,
    images: [nausnice071],
    customizable: true,
    available: true,
  },
  {
    id: '8',
    name: 'Zlatne minimalističke naušnice',
    description: 'Elegantne male naušnice sa zlatnim detaljima.',
    price: 14,
    images: [nausnice081],
    customizable: true,
    available: true,
  },
  {
    id: '9',
    name: 'Leptir naušnice',
    description: 'Ručno izrađene naušnice s motivom leptira.',
    price: 17,
    images: [nausnice091],
    customizable: true,
    available: true,
  },
  {
    id: '10',
    name: 'Zlatne viseće naušnice',
    description: 'Nježne viseće naušnice elegantnog izgleda.',
    price: 16,
    images: [nausnice101, nausnice102],
    customizable: true,
    available: true,
  },
];

export const getProductById = (id) =>
  products.find((product) => product.id === String(id));