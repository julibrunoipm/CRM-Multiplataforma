#pragma once

#include "crm/repository/ClientRepository.hpp"

#include <istream>
#include <ostream>
#include <string>

namespace crm {

class ConsoleApp {
public:
    ConsoleApp(std::istream& input, std::ostream& output, ClientRepository& clients);

    int run();

private:
    void showMenu();
    void addClient();
    void listClients() const;
    void findClient();
    void updateClient();
    void removeClient();
    void printClient(const Client& client) const;
    std::string readLine(const std::string& prompt);

    std::istream& input_;
    std::ostream& output_;
    ClientRepository& clients_;
};

}  // namespace crm
