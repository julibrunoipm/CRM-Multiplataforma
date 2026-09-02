#include "crm/console/ConsoleApp.hpp"
#include "crm/repository/FileClientRepository.hpp"
#include "crm/repository/FileOpportunityRepository.hpp"
#include "crm/web/WebServer.hpp"

#include <filesystem>
#include <iostream>
#include <stdexcept>
#include <vector>

using namespace std;

namespace {

filesystem::path findFrontendDirectory(const filesystem::path& executablePath)
{
    const vector<filesystem::path> candidates = {
        filesystem::current_path() / "frontend",
        filesystem::current_path() / ".." / "frontend",
        executablePath / ".." / "frontend",
    };

    for (const filesystem::path& candidate : candidates) {
        if (filesystem::exists(candidate / "index.html")) {
            return filesystem::weakly_canonical(candidate);
        }
    }

    throw runtime_error("No se encontro la carpeta frontend");
}

}  // namespace

int main(const int argc, char* argv[])
{
    const filesystem::path executablePath = argc > 0
        ? filesystem::absolute(argv[0]).parent_path()
        : filesystem::current_path();
    crm::FileClientRepository clients(executablePath / "data" / "clients.db");
    crm::FileOpportunityRepository opportunities(executablePath / "data" / "opportunities.db");

    bool consoleMode = false;
    string host = "127.0.0.1";
    for (int index = 1; index < argc; ++index) {
        const string argument = argv[index];
        if (argument == "--console") {
            consoleMode = true;
        } else if (argument == "--host" && index + 1 < argc) {
            host = argv[++index];
        }
    }

    if (consoleMode) {
        crm::ConsoleApp application(cin, cout, clients);
        return application.run();
    }

    crm::WebServer server(clients, opportunities, findFrontendDirectory(executablePath));
    cout << "CRM API disponible en http://" << host << ":8080\n";
    return server.listen(host, 8080) ? 0 : 1;
}
