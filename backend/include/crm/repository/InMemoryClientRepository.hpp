#pragma once

#include "crm/repository/ClientRepository.hpp"

#include <cstddef>
#include <optional>
#include <string>
#include <unordered_map>
#include <vector>

namespace crm {

class InMemoryClientRepository : public ClientRepository {
public:
    void add(const Client& client) override;
    std::optional<Client> findById(const std::string& id) const override;
    std::vector<Client> findAll() const override;
    void update(const Client& client) override;
    bool remove(const std::string& id) override;
    std::size_t size() const override;

private:
    std::unordered_map<std::string, Client> clients_;
};

}  // namespace crm
