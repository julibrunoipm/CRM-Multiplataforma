#include "crm/web/WebServer.hpp"

#include "crm/domain/Role.hpp"
#include "httplib/httplib.h"
#include "nlohmann/json.hpp"

#include <filesystem>
#include <mutex>
#include <stdexcept>
#include <string>

using namespace std;
using json = nlohmann::json;

namespace crm {

namespace {

void prepareResponse(httplib::Response& response)
{
    response.set_header("Access-Control-Allow-Origin", "*");
    response.set_header("Access-Control-Allow-Headers", "Content-Type");
    response.set_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
}

void sendJson(httplib::Response& response, const json& body, const int status = 200)
{
    prepareResponse(response);
    response.status = status;
    response.set_content(body.dump(), "application/json; charset=utf-8");
}

json clientToJson(const Client& client)
{
    return {
        {"id", client.id()},
        {"name", client.name()},
        {"email", client.email()},
        {"phone", client.phone()},
        {"needs", client.needs()},
        {"assignedSellerId", client.assignedSellerId()},
        {"active", client.isActive()},
    };
}

Client clientFromJson(const string& id, const json& body)
{
    Client client(
        id,
        body.at("name").get<string>(),
        body.at("assignedSellerId").get<string>());
    client.setEmail(body.value("email", ""));
    client.setPhone(body.value("phone", ""));
    client.setNeeds(body.value("needs", ""));
    client.setActive(body.value("active", true));
    return client;
}

void sendBadRequest(httplib::Response& response, const exception& error)
{
    sendJson(response, {{"error", error.what()}}, 400);
}

}  // namespace

class WebServer::Implementation {
public:
    Implementation(ClientRepository& clients, filesystem::path frontendDirectory)
        : clients_(clients), frontendDirectory_(move(frontendDirectory))
    {
        configureRoutes();
        configureFrontend();
    }

    void configureRoutes()
    {
        server_.Options(R"(/api/.*)", [](const httplib::Request&, httplib::Response& response) {
            prepareResponse(response);
            response.status = 204;
        });

        server_.Get("/api/health", [](const httplib::Request&, httplib::Response& response) {
            sendJson(response, {{"status", "ok"}});
        });

        server_.Post("/api/auth/login", [](const httplib::Request& request, httplib::Response& response) {
            try {
                const json body = json::parse(request.body);
                const string email = body.at("email").get<string>();
                const string password = body.at("password").get<string>();

                json user;
                if (email == "vendedor@empresa.com" && password == "vendedor123") {
                    user = {{"id", "seller-1"}, {"name", "Vendedor Demo"},
                            {"email", email}, {"role", roleToString(Role::Seller)}};
                } else if (email == "gerente@empresa.com" && password == "gerente123") {
                    user = {{"id", "manager-1"}, {"name", "Gerente Demo"},
                            {"email", email}, {"role", roleToString(Role::Manager)}};
                } else if (email == "admin@empresa.com" && password == "admin123") {
                    user = {{"id", "admin-1"}, {"name", "Administrador Demo"},
                            {"email", email}, {"role", roleToString(Role::Administrator)}};
                } else {
                    sendJson(response, {{"error", "Correo o contrasena incorrectos"}}, 401);
                    return;
                }

                sendJson(response, {{"user", user}});
            } catch (const exception& error) {
                sendBadRequest(response, error);
            }
        });

        server_.Get("/api/clients", [this](const httplib::Request&, httplib::Response& response) {
            lock_guard<mutex> lock(mutex_);
            json result = json::array();
            for (const Client& client : clients_.findAll()) {
                result.push_back(clientToJson(client));
            }
            sendJson(response, result);
        });

        server_.Get(R"(/api/clients/([^/]+))", [this](
            const httplib::Request& request,
            httplib::Response& response) {
            lock_guard<mutex> lock(mutex_);
            const auto client = clients_.findById(request.matches[1].str());
            if (!client.has_value()) {
                sendJson(response, {{"error", "Cliente no encontrado"}}, 404);
                return;
            }
            sendJson(response, clientToJson(*client));
        });

        server_.Post("/api/clients", [this](
            const httplib::Request& request,
            httplib::Response& response) {
            try {
                const json body = json::parse(request.body);
                Client client = clientFromJson(body.at("id").get<string>(), body);
                lock_guard<mutex> lock(mutex_);
                clients_.add(client);
                sendJson(response, clientToJson(client), 201);
            } catch (const invalid_argument& error) {
                sendJson(response, {{"error", error.what()}}, 409);
            } catch (const exception& error) {
                sendBadRequest(response, error);
            }
        });

        server_.Put(R"(/api/clients/([^/]+))", [this](
            const httplib::Request& request,
            httplib::Response& response) {
            try {
                Client client = clientFromJson(
                    request.matches[1].str(),
                    json::parse(request.body));
                lock_guard<mutex> lock(mutex_);
                clients_.update(client);
                sendJson(response, clientToJson(client));
            } catch (const out_of_range& error) {
                sendJson(response, {{"error", error.what()}}, 404);
            } catch (const exception& error) {
                sendBadRequest(response, error);
            }
        });

        server_.Delete(R"(/api/clients/([^/]+))", [this](
            const httplib::Request& request,
            httplib::Response& response) {
            lock_guard<mutex> lock(mutex_);
            if (!clients_.remove(request.matches[1].str())) {
                sendJson(response, {{"error", "Cliente no encontrado"}}, 404);
                return;
            }
            prepareResponse(response);
            response.status = 204;
        });
    }

    void configureFrontend()
    {
        if (!filesystem::exists(frontendDirectory_ / "index.html")) {
            throw runtime_error("No se encontro la carpeta del frontend: "
                + frontendDirectory_.string());
        }

        if (!server_.set_mount_point("/", frontendDirectory_.string())) {
            throw runtime_error("No se pudo publicar la carpeta del frontend");
        }
    }

    ClientRepository& clients_;
    filesystem::path frontendDirectory_;
    httplib::Server server_;
    mutex mutex_;
};

WebServer::WebServer(ClientRepository& clients, filesystem::path frontendDirectory)
    : implementation_(make_unique<Implementation>(clients, move(frontendDirectory)))
{
}

WebServer::~WebServer() = default;

bool WebServer::listen(const string& host, const int port)
{
    return implementation_->server_.listen(host, port);
}

void WebServer::stop()
{
    implementation_->server_.stop();
}

}  // namespace crm
