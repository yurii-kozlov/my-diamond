import ClientApp from './ClientApp'

/** Уся логіка — на клієнті (localStorage, жести, анімації). Сервер віддає лише оболонку. */
export default function Page() {
  return <ClientApp />
}
