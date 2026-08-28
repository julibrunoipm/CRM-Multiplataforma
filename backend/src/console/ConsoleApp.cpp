#include "crm/console/ConsoleApp.hpp"

#include <exception>
#include <string>

using namespace std;

namespace crm {

ConsoleApp::ConsoleApp(istream& input, ostream& output, ClientRepository& clients)
    : input_(input), output_(output), clients_(clients)
{
}

int ConsoleApp::run()
{
    output_ << "CRM Backend\n";

    while (input_) {
        showMenu();
        const string option = readLine("Opcion: ");

        try {
            if (option == "1") {
                addClient();
            } else if (option == "2") {
                listClients();
            } else if (option == "3") {
                findClient();
            } else if (option == "4") {
                updateClient();
            } else if (option == "5") {
                removeClient();
            } else if (option == "0" || !input_) {
                output_ << "Backend finalizado.\n";
                return 0;
            } else {
                output_ << "Opcion invalida.\n";
            }
        } catch (const exception& error) {
            output_ << "Error: " << error.what() << '\n';
        }
    }

    return 0;
}

void ConsoleApp::showMenu()
{
    output_ << "\n1. Crear cliente\n"
            << "2. Listar clientes\n"
            << "3. Buscar cliente\n"
            << "4. Actualizar cliente\n"
            << "5. Eliminar cliente\n"
            << "0. Salir\n";
}

void ConsoleApp::addClient()
{
    const string id = readLine("ID: ");
    const string name = readLine("Nombre: ");
    const string sellerId = readLine("ID del vendedor: ");

    Client client(id, name, sellerId);
    client.setEmail(readLine("Correo: "));
    client.setPhone(readLine("Telefono: "));
    client.setNeeds(readLine("Necesidades: "));

    clients_.add(client);
    output_ << "Cliente creado.\n";
}

void ConsoleApp::listClients() const
{
    const auto clients = clients_.findAll();
    if (clients.empty()) {
        output_ << "No hay clientes registrados.\n";
        return;
    }

    for (const Client& client : clients) {
        printClient(client);
    }
}

void ConsoleApp::findClient()
{
    const string id = readLine("ID: ");
    const auto client = clients_.findById(id);

    if (!client.has_value()) {
        output_ << "Cliente no encontrado.\n";
        return;
    }

    printClient(*client);
}

void ConsoleApp::updateClient()
{
    const string id = readLine("ID: ");
    auto client = clients_.findById(id);
    if (!client.has_value()) {
        output_ << "Cliente no encontrado.\n";
        return;
    }

    client->setName(readLine("Nuevo nombre: "));
    client->setEmail(readLine("Nuevo correo: "));
    client->setPhone(readLine("Nuevo telefono: "));
    client->setNeeds(readLine("Nuevas necesidades: "));
    clients_.update(*client);
    output_ << "Cliente actualizado.\n";
}

void ConsoleApp::removeClient()
{
    const string id = readLine("ID: ");
    output_ << (clients_.remove(id) ? "Cliente eliminado.\n" : "Cliente no encontrado.\n");
}

void ConsoleApp::printClient(const Client& client) const
{
    output_ << "- " << client.id() << " | " << client.name()
            << " | " << client.email() << " | " << client.phone() << '\n';
}

string ConsoleApp::readLine(const string& prompt)
{
    output_ << prompt;
    string value;
    getline(input_, value);
    return value;
}

}  // namespace crm
