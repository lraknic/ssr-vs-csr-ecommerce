function Footer() {
  return (
    <footer className="bg-gray-800 text-white py-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="text-lg font-semibold mb-4">Techstore</h3>
            <p className="text-gray-400">
              Vaša trgovina za najnovije informatičke proizvode. Kvaliteta i pouzdanost na prvom mjestu.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Kontakt</h3>
            <div className="text-gray-400 space-y-2">
              <p>Email: info@techstore.hr</p>
              <p>Telefon: +385 1 234 5678</p>
              <p>Adresa: Zagreb, Hrvatska</p>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; {new Date().getFullYear()} Techstore. Sva prava pridržana.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;