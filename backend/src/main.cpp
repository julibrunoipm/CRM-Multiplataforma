#include "crm/console/ConsoleApp.hpp"
#include "crm/repository/FileClientRepository.hpp"
#include "crm/web/WebServer.hpp"

#include <filesystem>
#include <iostream>

using namespace std;

int main(const int argc, char* argv[])
{
    const filesystem::path executablePath = argc > 0
        ? filesystem::absolute(argv[0]).parent_path()
        : filesystem::current_path();
    crm::FileClientRepository clients(executablePath / "data" / "clients.db");

    if (argc > 1 && string(argv[1]) == "--console") {
        crm::ConsoleApp application(cin, cout, clients);
        return application.run();
    }

    crm::WebServer server(clients);
    cout << "CRM API disponible en http://127.0.0.1:8080\n";
    return server.listen("127.0.0.1", 8080) ? 0 : 1;
}
