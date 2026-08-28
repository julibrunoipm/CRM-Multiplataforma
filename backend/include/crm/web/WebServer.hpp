#pragma once

#include "crm/repository/ClientRepository.hpp"

#include <memory>
#include <string>

namespace crm {

class WebServer {
public:
    explicit WebServer(ClientRepository& clients);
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
