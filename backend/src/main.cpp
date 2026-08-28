#include "crm/console/ConsoleApp.hpp"
#include "crm/repository/FileClientRepository.hpp"

#include <filesystem>
#include <iostream>

using namespace std;

int main(const int argc, char* argv[])
{
    const filesystem::path executablePath = argc > 0
        ? filesystem::absolute(argv[0]).parent_path()
        : filesystem::current_path();
    crm::FileClientRepository clients(executablePath / "data" / "clients.db");
    crm::ConsoleApp application(cin, cout, clients);
    return application.run();
}
