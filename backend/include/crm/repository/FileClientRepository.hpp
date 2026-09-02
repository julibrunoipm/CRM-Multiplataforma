#pragma once

#include "crm/repository/ClientRepository.hpp"

#include <filesystem>
#include <string>
#include <unordered_map>

namespace crm {

class FileClientRepository : public ClientRepository {
public:
    explicit FileClientRepository(std::filesystem::path filePath);

    void add(const Client& client) override;
    std::optional<Client> findById(const std::string& id) const override;
    std::vector<Client> findAll() const override;
    void update(const Client& client) override;
    bool remove(const std::string& id) override;
    std::size_t size() const override;

private:
    void load();
    void save() const;

    std::filesystem::path filePath_;
    std::unordered_map<std::string, Client> clients_;
};

}  // namespace crm
