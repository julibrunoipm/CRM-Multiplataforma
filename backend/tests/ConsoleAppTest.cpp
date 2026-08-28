#include "crm/console/ConsoleApp.hpp"
#include "crm/repository/InMemoryClientRepository.hpp"

#include <cassert>
#include <sstream>
#include <string>

using namespace std;

int main()
{
    istringstream input(
        "1\nclient-1\nComercio Norte\nseller-1\ncontacto@comercio.com\n"
        "+54 11 5555-0101\nRenovar equipamiento\n"
        "2\n"
        "3\nclient-1\n"
        "4\nclient-1\nComercio Actualizado\nnuevo@comercio.com\n1234\nStock\n"
        "5\nclient-1\n"
        "2\n"
        "0\n");
    ostringstream output;

    crm::InMemoryClientRepository clients;
    crm::ConsoleApp application(input, output, clients);
    assert(application.run() == 0);

    const string result = output.str();
    assert(result.find("Cliente creado.") != string::npos);
    assert(result.find("Comercio Norte") != string::npos);
    assert(result.find("Cliente actualizado.") != string::npos);
    assert(result.find("Cliente eliminado.") != string::npos);
    assert(result.find("No hay clientes registrados.") != string::npos);
    assert(result.find("Backend finalizado.") != string::npos);

    return 0;
}
