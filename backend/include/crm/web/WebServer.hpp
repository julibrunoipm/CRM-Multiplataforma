#pragma once

#include "crm/repository/ClientRepository.hpp"
#include "crm/repository/OpportunityRepository.hpp"

#include <filesystem>
#include <memory>
#include <string>

namespace crm {

class WebServer {
public:
    WebServer(
        ClientRepository& clients,
        OpportunityRepository& opportunities,
        std::filesystem::path frontendDirectory);
    ~WebServer();

    WebServer(const WebServer&) = delete;
    WebServer& operator=(const WebServer&) = delete;

    bool listen(const std::string& host, int port);
    void stop();

private:
    class Implementation;
    std::unique_ptr<Implementation> implementation_;
};

}  // namespace crm
